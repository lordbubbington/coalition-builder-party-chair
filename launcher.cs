using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Management;
using System.Net;
using System.Reflection;
using System.Security.Cryptography;
using System.Threading;
using Microsoft.Win32;

internal static class Launcher
{
    private const string ProductName = "Coalition Builder - Party Chair";
    private const string Origin = "http://127.0.0.1:48182/";
    private static readonly string ResourceVersion = "v1-" + Assembly.GetExecutingAssembly().ManifestModule.ModuleVersionId.ToString("N");
    private static long _lastRequestUtcTicks = DateTime.UtcNow.Ticks;

    private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        { ".html", "text/html; charset=utf-8" },
        { ".htm", "text/html; charset=utf-8" },
        { ".js", "application/javascript; charset=utf-8" },
        { ".cjs", "application/javascript; charset=utf-8" },
        { ".css", "text/css; charset=utf-8" },
        { ".json", "application/json; charset=utf-8" },
        { ".svg", "image/svg+xml" },
        { ".png", "image/png" },
        { ".jpg", "image/jpeg" },
        { ".jpeg", "image/jpeg" },
        { ".gif", "image/gif" },
        { ".ico", "image/x-icon" },
        { ".woff", "font/woff" },
        { ".woff2", "font/woff2" },
        { ".csv", "text/csv; charset=utf-8" },
        { ".txt", "text/plain; charset=utf-8" }
    };

    [STAThread]
    private static void Main()
    {
        HttpListener listener = null;
        try
        {
            string appData = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            string installDir = Path.Combine(appData, ProductName);
            Directory.CreateDirectory(installDir);
            // Serialize repairs and server ownership during simultaneous launches.
            using (Mutex startup = new Mutex(false, @"Local\CoalitionBuilderPartyChairStartup"))
            {
                try { startup.WaitOne(); } catch (AbandonedMutexException) { }
                try
                {
                    ExtractGame(installDir);
                    listener = StartLocalServer(installDir);
                }
                finally { startup.ReleaseMutex(); }
            }
            string launchUrl = Origin + "index.html";

            string edge = FindEdge();
            if (edge == null)
            {
                Process.Start(new ProcessStartInfo(launchUrl) { UseShellExecute = true });
                if (listener != null)
                    Thread.Sleep(TimeSpan.FromHours(12));
                return;
            }

            string profile = Path.Combine(installDir, "BrowserProfile");
            Directory.CreateDirectory(profile);
            ClearStaleTabRestore(profile);
            Process browser = Process.Start(new ProcessStartInfo
            {
                FileName = edge,
                Arguments = "--app=\"" + launchUrl + "\" --new-window --user-data-dir=\"" + profile + "\" --no-first-run --no-default-browser-check --disable-background-mode --disable-session-crashed-bubble",
                WindowStyle = ProcessWindowStyle.Maximized,
                UseShellExecute = false
            });

            if (browser != null)
            {
                DateTime launchedAt = DateTime.UtcNow;
                browser.WaitForExit();
                // If Edge already had a process open for BrowserProfile, the new msedge.exe
                // hands off the URL and exits immediately; keep the local HTTP server alive
                // only while an msedge.exe process for this game's BrowserProfile is running.
                if (listener != null && (DateTime.UtcNow - launchedAt).TotalSeconds < 10)
                {
                    // Allow handed-off browser process time to register & finish loading all local scripts
                    Thread.Sleep(3000);
                    DateTime deadline = DateTime.UtcNow.AddHours(12);
                    while (DateTime.UtcNow < deadline)
                    {
                        bool recentlyActive = (DateTime.UtcNow - new DateTime(Interlocked.Read(ref _lastRequestUtcTicks), DateTimeKind.Utc)).TotalSeconds < 15;
                        if (!recentlyActive && !IsGameBrowserProfileRunning(profile))
                            break;
                        Thread.Sleep(2000);
                    }
                }
            }
        }
        catch (Exception ex)
        {
            try
            {
                string logPath = Path.Combine(Path.GetTempPath(), "CoalitionBuilderPartyChair-error.txt");
                File.WriteAllText(logPath, ex.ToString());
                Process.Start(new ProcessStartInfo("notepad.exe", "\"" + logPath + "\"") { UseShellExecute = true });
            }
            catch { }
        }
        finally
        {
            if (listener != null)
            {
                try { listener.Stop(); listener.Close(); } catch { }
            }
        }
    }

    private static HttpListener StartLocalServer(string rootDir)
    {
        // IndexedDB belongs to this exact origin. Never silently move saves to another port.
        string fullRoot = Path.GetFullPath(rootDir) + Path.DirectorySeparatorChar;
        HttpListener candidate = new HttpListener();
        try
        {
            candidate.Prefixes.Add(Origin);
            candidate.Start();
        }
        catch (HttpListenerException ex)
        {
            candidate.Close();
            try
            {
                HttpWebRequest probe = (HttpWebRequest)WebRequest.Create(Origin + "party-chair-health");
                probe.Proxy = null;
                probe.AllowAutoRedirect = false;
                probe.Timeout = 1500;
                using (HttpWebResponse response = (HttpWebResponse)probe.GetResponse())
                {
                    if (response.StatusCode == HttpStatusCode.NoContent &&
                        response.Headers["X-Party-Chair"] == ResourceVersion) return null;
                }
            }
            catch (WebException) { }
            throw new IOException("Close the previous game or other application using port 48182 and retry. The game uses this port to access your saved campaigns.", ex);
        }
        Thread serverThread = new Thread(() => ServeLoop(candidate, fullRoot)) { IsBackground = true };
        serverThread.Start();
        return candidate;
    }

    private static void ServeLoop(HttpListener listener, string fullRoot)
    {
        while (listener.IsListening)
        {
            HttpListenerContext ctx;
            try
            {
                ctx = listener.GetContext();
            }
            catch
            {
                break;
            }

            ThreadPool.QueueUserWorkItem(_ => HandleRequest(ctx, fullRoot));
        }
    }

    private static void HandleRequest(HttpListenerContext ctx, string fullRoot)
    {
        Interlocked.Exchange(ref _lastRequestUtcTicks, DateTime.UtcNow.Ticks);
        try
        {
            string rawPath = Uri.UnescapeDataString(ctx.Request.Url.AbsolutePath ?? "/");
            if (rawPath == "/party-chair-health")
            {
                ctx.Response.Headers["X-Party-Chair"] = ResourceVersion;
                ctx.Response.StatusCode = 204;
                ctx.Response.Close();
                return;
            }
            if (string.IsNullOrEmpty(rawPath) || rawPath == "/")
                rawPath = "/index.html";

            string relPath = rawPath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
            string fullPath = Path.GetFullPath(Path.Combine(fullRoot, relPath));

            if (!fullPath.StartsWith(fullRoot, StringComparison.OrdinalIgnoreCase) || !File.Exists(fullPath))
            {
                ctx.Response.StatusCode = 404;
                ctx.Response.Close();
                return;
            }

            string ext = Path.GetExtension(fullPath);
            string mime;
            ctx.Response.ContentType = MimeTypes.TryGetValue(ext, out mime) ? mime : "application/octet-stream";
            ctx.Response.Headers["Cache-Control"] = "no-cache";

            byte[] bytes = File.ReadAllBytes(fullPath);
            ctx.Response.ContentLength64 = bytes.Length;
            ctx.Response.OutputStream.Write(bytes, 0, bytes.Length);
            ctx.Response.OutputStream.Close();
        }
        catch
        {
            try { ctx.Response.StatusCode = 500; ctx.Response.Close(); } catch { }
        }
    }

    private static string Digest(Stream input)
    {
        using (SHA256 hash = SHA256.Create())
            return Convert.ToBase64String(hash.ComputeHash(input));
    }

    private static void ExtractGame(string installDir)
    {
        using (Stream resource = Assembly.GetExecutingAssembly().GetManifestResourceStream("CoalitionBuilder.Payload"))
        using (ZipArchive archive = new ZipArchive(resource, ZipArchiveMode.Read))
        {
            string root = Path.GetFullPath(installDir) + Path.DirectorySeparatorChar;
            string manifestPath = Path.Combine(root, ".resources.manifest");
            string[] previous = File.Exists(manifestPath) ? File.ReadAllLines(manifestPath) : new string[0];
            bool sameVersion = previous.Length > 0 && previous[0] == ResourceVersion;
            List<string> manifest = new List<string> { ResourceVersion };
            foreach (ZipArchiveEntry entry in archive.Entries)
            {
                string target = Path.GetFullPath(Path.Combine(installDir, entry.FullName));
                if (!target.StartsWith(root, StringComparison.OrdinalIgnoreCase))
                    throw new InvalidDataException("The packaged game contains an invalid path.");

                if (String.IsNullOrEmpty(entry.Name))
                {
                    Directory.CreateDirectory(target);
                    continue;
                }

                // Archive order is fixed for this assembly. A new payload refreshes the
                // expected hashes, but unchanged files still keep their timestamps.
                int index = manifest.Count;
                string prefix = entry.FullName + "\t";
                string expected = null;
                if (sameVersion && index < previous.Length && previous[index].StartsWith(prefix, StringComparison.Ordinal))
                    expected = previous[index].Substring(prefix.Length);
                if (expected == null || expected.Length != 44)
                    using (Stream source = entry.Open()) expected = Digest(source);
                manifest.Add(prefix + expected);
                if (File.Exists(target) && new FileInfo(target).Length == entry.Length)
                {
                    using (Stream current = File.OpenRead(target))
                        if (Digest(current) == expected) continue;
                }
                Directory.CreateDirectory(Path.GetDirectoryName(target));
                using (Stream input = entry.Open())
                using (FileStream output = new FileStream(target, FileMode.Create, FileAccess.Write, FileShare.None))
                    input.CopyTo(output);
            }
            if (!manifest.SequenceEqual(previous)) File.WriteAllLines(manifestPath, manifest);
        }
    }

    private static bool IsGameBrowserProfileRunning(string profileDir)
    {
        try
        {
            using (var searcher = new ManagementObjectSearcher("SELECT CommandLine FROM Win32_Process WHERE Name = 'msedge.exe' OR Name = 'chrome.exe'"))
            using (var results = searcher.Get())
            {
                foreach (ManagementObject obj in results)
                {
                    string cmd = obj["CommandLine"] as string;
                    if (!string.IsNullOrEmpty(cmd) && cmd.IndexOf(profileDir, StringComparison.OrdinalIgnoreCase) >= 0)
                        return true;
                }
            }
        }
        catch { }
        return false;
    }

    private static void ClearStaleTabRestore(string profileDir)
    {
        // Clear only tab-restore session files so Edge cannot reopen a regular tabbed browser window
        // instead of --app mode; IndexedDB and Local Storage (game saves) are never touched.
        try
        {
            string defaultDir = Path.Combine(profileDir, "Default");
            if (!Directory.Exists(defaultDir)) return;
            string sessionsDir = Path.Combine(defaultDir, "Sessions");
            if (Directory.Exists(sessionsDir))
            {
                try { Directory.Delete(sessionsDir, true); } catch { }
            }
            string[] staleFiles = { "Current Session", "Current Tabs", "Last Session", "Last Tabs" };
            foreach (string name in staleFiles)
            {
                string fp = Path.Combine(defaultDir, name);
                if (File.Exists(fp)) { try { File.Delete(fp); } catch { } }
            }
        }
        catch { }
    }

    private static string FindEdge()
    {
        string programFilesX86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
        string programFiles = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
        string localAppData = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        string[] candidates =
        {
            Path.Combine(programFilesX86, "Microsoft", "Edge", "Application", "msedge.exe"),
            Path.Combine(programFiles, "Microsoft", "Edge", "Application", "msedge.exe"),
            Path.Combine(localAppData, "Microsoft", "Edge", "Application", "msedge.exe")
        };
        string found = candidates.FirstOrDefault(File.Exists);
        if (found != null) return found;

        // Check Windows App Paths registry for Edge or Chrome so we always get --app standalone window mode
        string[] regNames = { "msedge.exe", "chrome.exe" };
        foreach (string exeName in regNames)
        {
            foreach (RegistryKey root in new[] { Registry.LocalMachine, Registry.CurrentUser })
            {
                try
                {
                    using (RegistryKey key = root.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exeName))
                    {
                        string val = key != null ? key.GetValue(null) as string : null;
                        if (!string.IsNullOrEmpty(val))
                        {
                            val = val.Trim().Trim('"');
                            if (File.Exists(val)) return val;
                        }
                    }
                }
                catch { }
            }
        }
        return null;
    }
}
