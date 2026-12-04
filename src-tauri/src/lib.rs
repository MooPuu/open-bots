use serde::Serialize;
use std::collections::HashMap;
use std::path::PathBuf;
use std::process::{Command, Stdio};
use std::sync::{Mutex, OnceLock};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Emitter, Manager,
};

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x08000000;

static ACTIVE_DOWNLOAD_PIDS: OnceLock<Mutex<HashMap<String, u32>>> = OnceLock::new();

fn download_pids() -> &'static Mutex<HashMap<String, u32>> {
    ACTIVE_DOWNLOAD_PIDS.get_or_init(|| Mutex::new(HashMap::new()))
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
struct RigSpecs {
    os: String,
    cpu_name: String,
    cpu_threads: usize,
    total_ram_gb: f64,
    available_ram_gb: f64,
    gpu_name: String,
    gpu_vram_gb: f64,
    has_discrete_gpu: bool,
    disk_free_gb: f64,
    disk_total_gb: f64,
    models_dir: String,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
struct ScannedModelFile {
    file_name: String,
    file_path: String,
    size_bytes: u64,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
struct HfDownloadProgress {
    download_id: String,
    downloaded_bytes: u64,
    speed_bytes_per_sec: u64,
    status: String, // "downloading" | "completed" | "failed" | "cancelled"
    file_path: String,
    error: Option<String>,
}

fn resolve_models_dir(app: &tauri::AppHandle, custom_dir: Option<String>) -> PathBuf {
    if let Some(dir) = custom_dir {
        let trimmed = dir.trim();
        if !trimmed.is_empty() {
            return PathBuf::from(trimmed);
        }
    }
    if let Ok(local_data) = app.path().app_local_data_dir() {
        return local_data.join("models");
    }
    PathBuf::from("models")
}

#[tauri::command]
fn get_default_models_dir(app: tauri::AppHandle) -> String {
    let dir = resolve_models_dir(&app, None);
    let _ = std::fs::create_dir_all(&dir);
    dir.to_string_lossy().to_string()
}

#[tauri::command]
fn inspect_user_rig(app: tauri::AppHandle, target_dir: Option<String>) -> RigSpecs {
    let models_dir = resolve_models_dir(&app, target_dir);
    let _ = std::fs::create_dir_all(&models_dir);

    let cpu_threads = std::thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(8);

    #[allow(unused_mut)]
    let mut total_ram_gb = 16.0_f64;
    #[allow(unused_mut)]
    let mut available_ram_gb = 8.0_f64;
    #[allow(unused_mut)]
    let mut cpu_name = "Desktop Processor".to_string();
    #[allow(unused_mut)]
    let mut gpu_name = "Integrated Graphics".to_string();
    #[allow(unused_mut)]
    let mut gpu_vram_gb = 0.0_f64;
    #[allow(unused_mut)]
    let mut has_discrete_gpu = false;
    #[allow(unused_mut)]
    let mut disk_free_gb = 100.0_f64;
    #[allow(unused_mut)]
    let mut disk_total_gb = 500.0_f64;

    #[cfg(windows)]
    {
        #[repr(C)]
        struct MEMORYSTATUSEX {
            dw_length: u32,
            dw_memory_load: u32,
            ull_total_phys: u64,
            ull_avail_phys: u64,
            ull_total_page_file: u64,
            ull_avail_page_file: u64,
            ull_total_virtual: u64,
            ull_avail_virtual: u64,
            ull_avail_extended_virtual: u64,
        }

        #[link(name = "kernel32")]
        unsafe extern "system" {
            fn GlobalMemoryStatusEx(lpBuffer: *mut MEMORYSTATUSEX) -> i32;
            fn GetDiskFreeSpaceExW(
                lpDirectoryName: *const u16,
                lpFreeBytesAvailableToCaller: *mut u64,
                lpTotalNumberOfBytes: *mut u64,
                lpTotalNumberOfFreeBytes: *mut u64,
            ) -> i32;
        }

        let mut mem = MEMORYSTATUSEX {
            dw_length: std::mem::size_of::<MEMORYSTATUSEX>() as u32,
            dw_memory_load: 0,
            ull_total_phys: 0,
            ull_avail_phys: 0,
            ull_total_page_file: 0,
            ull_avail_page_file: 0,
            ull_total_virtual: 0,
            ull_avail_virtual: 0,
            ull_avail_extended_virtual: 0,
        };
        unsafe {
            if GlobalMemoryStatusEx(&mut mem) != 0 {
                total_ram_gb = (mem.ull_total_phys as f64) / (1024.0 * 1024.0 * 1024.0);
                available_ram_gb = (mem.ull_avail_phys as f64) / (1024.0 * 1024.0 * 1024.0);
            }
        }

        // Disk free space for models_dir
        let wide_dir: Vec<u16> = models_dir
            .to_string_lossy()
            .encode_utf16()
            .chain(std::iter::once(0))
            .collect();
        let mut free_avail = 0u64;
        let mut total_bytes = 0u64;
        let mut total_free = 0u64;
        unsafe {
            if GetDiskFreeSpaceExW(
                wide_dir.as_ptr(),
                &mut free_avail,
                &mut total_bytes,
                &mut total_free,
            ) != 0
            {
                disk_free_gb = (free_avail as f64) / (1024.0 * 1024.0 * 1024.0);
                disk_total_gb = (total_bytes as f64) / (1024.0 * 1024.0 * 1024.0);
            }
        }

        // Try fast nvidia-smi first for accurate NVIDIA VRAM (>4GB adapters)
        if let Ok(out) = Command::new("nvidia-smi")
            .args([
                "--query-gpu=name,memory.total",
                "--format=csv,noheader,nounits",
            ])
            .creation_flags(CREATE_NO_WINDOW)
            .output()
        {
            if out.status.success() {
                let text = String::from_utf8_lossy(&out.stdout);
                if let Some(first_line) = text.lines().next() {
                    let parts: Vec<&str> = first_line.split(',').collect();
                    if parts.len() >= 2 {
                        gpu_name = parts[0].trim().to_string();
                        if let Ok(mb) = parts[1].trim().parse::<f64>() {
                            gpu_vram_gb = mb / 1024.0;
                            has_discrete_gpu = gpu_vram_gb >= 2.0;
                        }
                    }
                }
            }
        }

        // Query CPU name and fallback GPU info via PowerShell CIM
        let ps_cmd = "$cpu = (Get-CimInstance Win32_Processor | Select-Object -First 1 -ExpandProperty Name); $gpu = Get-CimInstance Win32_VideoController | Sort-Object AdapterRAM -Descending | Select-Object -First 1; Write-Output \"$cpu|||$($gpu.Name)|||$($gpu.AdapterRAM)\"";
        if let Ok(out) = Command::new("powershell")
            .args(["-NoProfile", "-Command", ps_cmd])
            .creation_flags(CREATE_NO_WINDOW)
            .output()
        {
            if out.status.success() {
                let raw = String::from_utf8_lossy(&out.stdout).trim().to_string();
                let parts: Vec<&str> = raw.split("|||").collect();
                if let Some(c) = parts.first() {
                    let trimmed = c.trim();
                    if !trimmed.is_empty() {
                        cpu_name = trimmed.to_string();
                    }
                }
                if gpu_vram_gb == 0.0 && parts.len() >= 3 {
                    let g_name = parts[1].trim();
                    if !g_name.is_empty() {
                        gpu_name = g_name.to_string();
                    }
                    if let Ok(bytes) = parts[2].trim().parse::<f64>() {
                        gpu_vram_gb = bytes / (1024.0 * 1024.0 * 1024.0);
                        has_discrete_gpu = !gpu_name.to_lowercase().contains("basic") && gpu_vram_gb >= 2.0;
                    }
                }
            }
        }
    }

    RigSpecs {
        os: std::env::consts::OS.to_string(),
        cpu_name,
        cpu_threads,
        total_ram_gb: (total_ram_gb * 10.0).round() / 10.0,
        available_ram_gb: (available_ram_gb * 10.0).round() / 10.0,
        gpu_name,
        gpu_vram_gb: (gpu_vram_gb * 10.0).round() / 10.0,
        has_discrete_gpu,
        disk_free_gb: (disk_free_gb * 10.0).round() / 10.0,
        disk_total_gb: (disk_total_gb * 10.0).round() / 10.0,
        models_dir: models_dir.to_string_lossy().to_string(),
    }
}

#[tauri::command]
fn scan_local_models_dir(app: tauri::AppHandle, dir_path: Option<String>) -> Vec<ScannedModelFile> {
    let dir = resolve_models_dir(&app, dir_path);
    let mut found = Vec::new();
    let allowed_ext = ["gguf", "safetensors", "bin", "onnx"];

    if let Ok(entries) = std::fs::read_dir(&dir) {
        for entry in entries.flatten() {
            let path = entry.path();
            if path.is_file() {
                if let Some(ext) = path.extension().and_then(|e| e.to_str()) {
                    if allowed_ext.contains(&ext.to_lowercase().as_str()) {
                        if let Ok(meta) = entry.metadata() {
                            found.push(ScannedModelFile {
                                file_name: entry.file_name().to_string_lossy().to_string(),
                                file_path: path.to_string_lossy().to_string(),
                                size_bytes: meta.len(),
                            });
                        }
                    }
                }
            }
        }
    }
    found
}

#[tauri::command]
fn download_hf_model(
    app: tauri::AppHandle,
    download_id: String,
    url: String,
    dest_dir: Option<String>,
    file_name: String,
) -> Result<String, String> {
    let dir = resolve_models_dir(&app, dest_dir);
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;

    let clean_name = PathBuf::from(&file_name)
        .file_name()
        .map(|n| n.to_string_lossy().to_string())
        .unwrap_or_else(|| "model.gguf".to_string());
    let final_path = dir.join(&clean_name);
    let part_path = dir.join(format!("{}.part", clean_name));

    let part_str = part_path.to_string_lossy().to_string();
    let final_str = final_path.to_string_lossy().to_string();
    let return_path = final_str.clone();

    let app_handle = app.clone();
    let id_clone = download_id.clone();

    std::thread::spawn(move || {
        let mut cmd = Command::new("curl.exe");
        cmd.args([
            "-L",
            "-sS",
            "--fail",
            "--connect-timeout",
            "20",
            "-o",
            &part_str,
            &url,
        ])
        .stdout(Stdio::null())
        .stderr(Stdio::piped());

        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);

        match cmd.spawn() {
            Ok(mut child) => {
                let pid = child.id();
                if let Ok(mut map) = download_pids().lock() {
                    map.insert(id_clone.clone(), pid);
                }

                let mut last_bytes = 0u64;
                let mut last_tick = std::time::Instant::now();

                loop {
                    match child.try_wait() {
                        Ok(Some(status)) => {
                            if let Ok(mut map) = download_pids().lock() {
                                map.remove(&id_clone);
                            }

                            if status.success() {
                                let _ = std::fs::rename(&part_path, &final_path);
                                let final_len = std::fs::metadata(&final_path)
                                    .map(|m| m.len())
                                    .unwrap_or(0);
                                let _ = app_handle.emit(
                                    "hf-download-progress",
                                    HfDownloadProgress {
                                        download_id: id_clone,
                                        downloaded_bytes: final_len,
                                        speed_bytes_per_sec: 0,
                                        status: "completed".to_string(),
                                        file_path: final_str,
                                        error: None,
                                    },
                                );
                            } else {
                                let _ = std::fs::remove_file(&part_path);
                                let _ = app_handle.emit(
                                    "hf-download-progress",
                                    HfDownloadProgress {
                                        download_id: id_clone,
                                        downloaded_bytes: 0,
                                        speed_bytes_per_sec: 0,
                                        status: "failed".to_string(),
                                        file_path: final_str,
                                        error: Some(format!(
                                            "Download exited with status {}",
                                            status.code().unwrap_or(-1)
                                        )),
                                    },
                                );
                            }
                            break;
                        }
                        Ok(None) => {
                            let cur_bytes = std::fs::metadata(&part_path)
                                .map(|m| m.len())
                                .unwrap_or(0);
                            let elapsed = last_tick.elapsed().as_secs_f64();
                            let speed = if elapsed >= 0.2 {
                                let diff = cur_bytes.saturating_sub(last_bytes);
                                last_bytes = cur_bytes;
                                last_tick = std::time::Instant::now();
                                (diff as f64 / elapsed) as u64
                            } else {
                                0
                            };

                            let _ = app_handle.emit(
                                "hf-download-progress",
                                HfDownloadProgress {
                                    download_id: id_clone.clone(),
                                    downloaded_bytes: cur_bytes,
                                    speed_bytes_per_sec: speed,
                                    status: "downloading".to_string(),
                                    file_path: final_str.clone(),
                                    error: None,
                                },
                            );
                            std::thread::sleep(std::time::Duration::from_millis(300));
                        }
                        Err(e) => {
                            if let Ok(mut map) = download_pids().lock() {
                                map.remove(&id_clone);
                            }
                            let _ = std::fs::remove_file(&part_path);
                            let _ = app_handle.emit(
                                "hf-download-progress",
                                HfDownloadProgress {
                                    download_id: id_clone,
                                    downloaded_bytes: 0,
                                    speed_bytes_per_sec: 0,
                                    status: "failed".to_string(),
                                    file_path: final_str,
                                    error: Some(e.to_string()),
                                },
                            );
                            break;
                        }
                    }
                }
            }
            Err(e) => {
                let _ = app_handle.emit(
                    "hf-download-progress",
                    HfDownloadProgress {
                        download_id: id_clone,
                        downloaded_bytes: 0,
                        speed_bytes_per_sec: 0,
                        status: "failed".to_string(),
                        file_path: final_str,
                        error: Some(e.to_string()),
                    },
                );
            }
        }
    });

    Ok(return_path)
}

#[tauri::command]
fn cancel_hf_download(download_id: String) -> bool {
    if let Ok(mut map) = download_pids().lock() {
        if let Some(pid) = map.remove(&download_id) {
            #[cfg(windows)]
            {
                let _ = Command::new("taskkill")
                    .args(["/F", "/PID", &pid.to_string()])
                    .creation_flags(CREATE_NO_WINDOW)
                    .output();
            }
            return true;
        }
    }
    false
}

#[tauri::command]
fn delete_local_model_file(file_path: String) -> Result<(), String> {
    let p = PathBuf::from(&file_path);
    if p.exists() && p.is_file() {
        std::fs::remove_file(&p).map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
fn open_models_folder(app: tauri::AppHandle, dir_path: Option<String>) {
    let dir = resolve_models_dir(&app, dir_path);
    let _ = std::fs::create_dir_all(&dir);
    #[cfg(windows)]
    {
        let _ = Command::new("explorer")
            .arg(dir.to_string_lossy().to_string())
            .spawn();
    }
}

#[tauri::command]
fn show_main_window(app: tauri::AppHandle) {
    if let Some(main) = app.get_webview_window("main") {
        let _ = main.show();
        let _ = main.unminimize();
        let _ = main.set_focus();
    }
}

#[tauri::command]
fn hide_main_window(app: tauri::AppHandle) {
    if let Some(main) = app.get_webview_window("main") {
        let _ = main.hide();
    }
}

#[tauri::command]
fn show_island_window(app: tauri::AppHandle) {
    if let Some(island) = app.get_webview_window("island") {
        let _ = island.show();
        let _ = island.set_focus();
    }
}

#[tauri::command]
fn hide_island_window(app: tauri::AppHandle) {
    if let Some(island) = app.get_webview_window("island") {
        let _ = island.hide();
    }
}

#[tauri::command]
fn switch_to_island(app: tauri::AppHandle) {
    if let Some(main) = app.get_webview_window("main") {
        let _ = main.hide();
    }
    if let Some(island) = app.get_webview_window("island") {
        let _ = island.set_always_on_top(true);
        if let Ok(Some(monitor)) = island.primary_monitor() {
            let screen_size = monitor.size();
            let scale = monitor.scale_factor();
            let win_width = 520.0 * scale;
            let x = ((screen_size.width as f64 - win_width) / 2.0).max(0.0) as i32;
            let y = (24.0 * scale) as i32;
            if let Ok(pos) = island.outer_position() {
                if (pos.x <= 10 && pos.y <= 10) || pos.x > screen_size.width as i32 || pos.y > screen_size.height as i32 {
                    let _ = island.set_position(tauri::Position::Physical(tauri::PhysicalPosition { x, y }));
                }
            }
        }
        let _ = island.show();
        let _ = island.set_focus();
    }
}

#[tauri::command]
fn switch_to_main(app: tauri::AppHandle) {
    if let Some(island) = app.get_webview_window("island") {
        let _ = island.hide();
    }
    if let Some(main) = app.get_webview_window("main") {
        let _ = main.show();
        let _ = main.unminimize();
        let _ = main.set_focus();
    }
}

#[tauri::command]
fn start_island_drag(window: tauri::WebviewWindow) {
    let _ = window.set_always_on_top(true);
    let _ = window.start_dragging();
    let _ = window.set_always_on_top(true);
}

#[tauri::command]
fn reset_island_position(app: tauri::AppHandle) {
    if let Some(island) = app.get_webview_window("island") {
        if let Ok(Some(monitor)) = island.primary_monitor() {
            let screen_size = monitor.size();
            let scale = monitor.scale_factor();
            let win_width = 520.0 * scale;
            let x = ((screen_size.width as f64 - win_width) / 2.0).max(0.0) as i32;
            let y = (24.0 * scale) as i32;
            let _ = island.set_position(tauri::Position::Physical(tauri::PhysicalPosition { x, y }));
        }
        let _ = island.set_always_on_top(true);
        let _ = island.show();
        let _ = island.set_focus();
    }
}

#[tauri::command]
fn resize_island(app: tauri::AppHandle, width: f64, height: f64) {
    if let Some(island) = app.get_webview_window("island") {
        let _ = island.set_size(tauri::Size::Logical(tauri::LogicalSize { width, height }));
    }
}

#[tauri::command]
fn get_cursor_position(app: tauri::AppHandle) -> Option<(f64, f64)> {
    if let Some(island) = app.get_webview_window("island") {
        #[cfg(windows)]
        {
            #[repr(C)]
            struct POINT {
                x: i32,
                y: i32,
            }
            #[link(name = "user32")]
            unsafe extern "system" {
                fn GetCursorPos(lpPoint: *mut POINT) -> i32;
            }

            let mut pt = POINT { x: 0, y: 0 };
            unsafe {
                if GetCursorPos(&mut pt) != 0 {
                    if let Ok(win_pos) = island.outer_position() {
                        let scale = island.scale_factor().unwrap_or(1.0);
                        let rel_x = (pt.x - win_pos.x) as f64 / scale;
                        let rel_y = (pt.y - win_pos.y) as f64 / scale;
                        return Some((rel_x, rel_y));
                    }
                }
            }
        }
        #[cfg(not(windows))]
        {
            if let Ok(pos) = island.cursor_position() {
                return Some((pos.x, pos.y));
            }
        }
    }
    None
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            // Create Tray Menu
            let open_i = MenuItem::with_id(app, "open_main", "Open Command Center", true, None::<&str>)?;
            let island_i = MenuItem::with_id(app, "open_island", "Show Floating Island", true, None::<&str>)?;
            let reset_i = MenuItem::with_id(app, "reset_island", "Center Floating Island", true, None::<&str>)?;
            let quit_i = MenuItem::with_id(app, "quit", "Quit Open Bots", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open_i, &island_i, &reset_i, &quit_i])?;

            // Build Tray Icon
            let icon = app
                .default_window_icon()
                .cloned()
                .unwrap_or_else(|| tauri::include_image!("icons/32x32.png"));

            let _tray = TrayIconBuilder::new()
                .icon(icon)
                .menu(&menu)
                .tooltip("Open Bots — Ambient Companion")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open_main" => {
                        if let Some(main) = app.get_webview_window("main") {
                            let _ = main.show();
                            let _ = main.unminimize();
                            let _ = main.set_focus();
                        }
                    }
                    "open_island" => {
                        if let Some(island) = app.get_webview_window("island") {
                            let _ = island.set_always_on_top(true);
                            let _ = island.show();
                            let _ = island.set_focus();
                        }
                    }
                    "reset_island" => {
                        if let Some(island) = app.get_webview_window("island") {
                            if let Ok(Some(monitor)) = island.primary_monitor() {
                                let screen_size = monitor.size();
                                let scale = monitor.scale_factor();
                                let win_width = 520.0 * scale;
                                let x = ((screen_size.width as f64 - win_width) / 2.0).max(0.0) as i32;
                                let y = (24.0 * scale) as i32;
                                let _ = island.set_position(tauri::Position::Physical(tauri::PhysicalPosition { x, y }));
                            }
                            let _ = island.set_always_on_top(true);
                            let _ = island.show();
                            let _ = island.set_focus();
                        }
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(main) = app.get_webview_window("main") {
                            if main.is_visible().unwrap_or(false) {
                                let _ = main.set_focus();
                            } else {
                                let _ = main.show();
                                let _ = main.unminimize();
                                let _ = main.set_focus();
                            }
                        }
                    }
                })
                .build(app)?;

            Ok(())
        })
        .on_window_event(|window, event| {
            if window.label() == "island" {
                match event {
                    tauri::WindowEvent::Moved(_) | tauri::WindowEvent::Focused(_) => {
                        let _ = window.set_always_on_top(true);
                    }
                    _ => {}
                }
            }
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .invoke_handler(tauri::generate_handler![
            show_main_window,
            hide_main_window,
            show_island_window,
            hide_island_window,
            switch_to_island,
            switch_to_main,
            resize_island,
            start_island_drag,
            reset_island_position,
            get_cursor_position,
            get_default_models_dir,
            inspect_user_rig,
            scan_local_models_dir,
            download_hf_model,
            cancel_hf_download,
            delete_local_model_file,
            open_models_folder
        ])
        .run(tauri::generate_context!())
        .expect("error while building tauri application");
}
