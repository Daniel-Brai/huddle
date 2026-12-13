#!/usr/bin/env bash
# Runs Huddle in a throwaway headless GNOME Shell isolated from your own session
#
#   scripts/preview.sh start [light|dark]   start the shell with the built extension
#   scripts/preview.sh run <command...>     run an app inside it
#   scripts/preview.sh eval '<js>'          evaluate JavaScript in the shell
#   scripts/preview.sh keys Super_L Alt_L t  press keys together, like a shortcut
#   scripts/preview.sh focus <app-id>        focus the first window of an app
#   scripts/preview.sh place <app-id> x y w h  move and resize that window
#   scripts/preview.sh shot <file.png>      take a screenshot
#   scripts/preview.sh stop                 shut it down

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
UUID="huddle@danielbrai.dev"
STATE="${HUDDLE_PREVIEW_DIR:-${XDG_RUNTIME_DIR:-/tmp}/huddle-preview}"
DISPLAY_NAME="huddle-preview-0"
SIZE="${HUDDLE_PREVIEW_SIZE:-1600x1000}"

# set HUDDLE_PREVIEW_X11=1 to let X11 apps in through XWayland
X11_FLAG=(--no-x11)
if [[ "${HUDDLE_PREVIEW_X11:-}" == 1 ]]; then
    X11_FLAG=()
fi

display_env() {
    export XDG_CONFIG_HOME="$STATE/config"
    export XDG_DATA_HOME="$STATE/data"
    export XDG_CACHE_HOME="$STATE/cache"
    export GSETTINGS_BACKEND=keyfile
    export WAYLAND_DISPLAY="$DISPLAY_NAME"
    export GDK_BACKEND=wayland
    export ADW_DEBUG_COLOR_SCHEME
    ADW_DEBUG_COLOR_SCHEME="$(cat "$STATE/scheme")"
    unset DISPLAY
}

preview_env() {
    display_env
    export DBUS_SESSION_BUS_ADDRESS
    DBUS_SESSION_BUS_ADDRESS="$(cat "$STATE/bus")"
}

# GNOME ships Adwaita as jpg, webp or jxl depending on the release
wallpaper() {
    find /usr/share/backgrounds/gnome -name "adwaita-$1.*" -print -quit
}

write_settings() {
    local scheme="$1"

    mkdir -p "$STATE/config/glib-2.0/settings"
    cat > "$STATE/config/glib-2.0/settings/keyfile" <<EOF
[org/gnome/shell]
enabled-extensions=['$UUID']
disable-user-extensions=false
welcome-dialog-last-shown-version='999'

[org/gnome/desktop/interface]
color-scheme='$scheme'
enable-hot-corners=false

[org/gnome/desktop/background]
picture-uri='file://$(wallpaper l)'
picture-uri-dark='file://$(wallpaper d)'
EOF
}

write_bus_config() {
    mkdir -p "$STATE/services"
    # only the prefs window and Flatpak's launcher are let in, so nothing like a keyring prompt can start
    cp /usr/share/dbus-1/services/org.gnome.Shell.Extensions.service "$STATE/services/" 2>/dev/null || true
    cp /usr/share/dbus-1/services/org.freedesktop.portal.Flatpak.service "$STATE/services/" 2>/dev/null || true
    cat > "$STATE/bus.conf" <<EOF
<!DOCTYPE busconfig PUBLIC "-//freedesktop//DTD D-Bus Bus Configuration 1.0//EN"
 "http://www.freedesktop.org/standards/dbus/1.0/busconfig.dtd">
<busconfig>
  <type>session</type>
  <listen>unix:dir=$STATE</listen>
  <auth>EXTERNAL</auth>
  <policy context="default">
    <allow send_destination="*" eavesdrop="true"/>
    <allow eavesdrop="true"/>
    <allow own="*"/>
  </policy>
  <servicedir>$STATE/services</servicedir>
</busconfig>
EOF
}

start() {
    local scheme="prefer-dark"

    if [[ "${1:-dark}" == "light" ]]; then
        scheme="default"
    fi

    stop 2>/dev/null || true
    rm -rf "$STATE"
    mkdir -p "$STATE/data/gnome-shell/extensions"
    cp -r "$ROOT/build" "$STATE/data/gnome-shell/extensions/$UUID"
    write_settings "$scheme"
    write_bus_config
    echo "$scheme" >"$STATE/scheme"

    # Services the bus starts, like the settings window, only see the bus's own environment
    display_env
    dbus-daemon --config-file="$STATE/bus.conf" --print-address=3 --print-pid=4 --fork \
        3>"$STATE/bus" 4>"$STATE/bus.pid"
    preview_env

    gnome-shell --headless --wayland "${X11_FLAG[@]}" --unsafe-mode \
        --wayland-display "$DISPLAY_NAME" --virtual-monitor "$SIZE" \
        >"$STATE/shell.log" 2>&1 &
    echo $! >"$STATE/shell.pid"

    gdbus wait --session --timeout 30 org.gnome.Shell
    sleep 2
    js 'Main.overview.hide(); "ok"' >/dev/null
    echo "shell running, log at $STATE/shell.log"
}

run() {
    preview_env
    setsid "$@" >>"$STATE/apps.log" 2>&1 &
}

js() {
    preview_env
    gdbus call --session --dest org.gnome.Shell --object-path /org/gnome/Shell \
        --method org.gnome.Shell.Eval "$1"
}

shot() {
    preview_env
    gdbus call --session --dest org.gnome.Shell.Screenshot --object-path /org/gnome/Shell/Screenshot \
        --method org.gnome.Shell.Screenshot.Screenshot false false "$(realpath -m "$1")" >/dev/null
    echo "$1"
}

window_js() {
    echo "global.display.list_all_windows().find(w => (w.get_wm_class() ?? '').includes('$1'))"
}

keys() {
    local names
    names="$(printf "'%s'," "$@")"
    js "const Clutter = imports.gi.Clutter;
        const seat = (global.stage.get_context?.().get_backend() ?? imports.gi.Clutter.get_default_backend()).get_default_seat();
        globalThis.huddlePreviewKeyboard ??= seat.create_virtual_device(Clutter.InputDeviceType.KEYBOARD_DEVICE);
        const keyboard = globalThis.huddlePreviewKeyboard;
        const keysyms = [${names}].map(name => Clutter['KEY_' + name]);
        const time = imports.gi.GLib.get_monotonic_time();
        keysyms.forEach(keysym => keyboard.notify_keyval(time, keysym, Clutter.KeyState.PRESSED));
        keysyms.reverse().forEach(keysym => keyboard.notify_keyval(time + 1000, keysym, Clutter.KeyState.RELEASED));
        'ok'" >/dev/null
}

focus() {
    js "$(window_js "$1").activate(global.get_current_time()); 'ok'" >/dev/null
}

place() {
    js "$(window_js "$1").move_resize_frame(false, $2, $3, $4, $5); 'ok'" >/dev/null
}

stop() {
    if [[ -f "$STATE/shell.pid" ]]; then
        kill "$(cat "$STATE/shell.pid")" 2>/dev/null || true
        sleep 1
    fi

    if [[ -f "$STATE/bus.pid" ]]; then
        kill "$(cat "$STATE/bus.pid")" 2>/dev/null || true
    fi
}

command="${1:-}"
shift || true

case "$command" in
    start) start "$@" ;;
    run) run "$@" ;;
    eval) js "$1" ;;
    keys) keys "$@" ;;
    focus) focus "$1" ;;
    place) place "$@" ;;
    shot) shot "$1" ;;
    stop) stop ;;
    *) sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
