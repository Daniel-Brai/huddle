# Contributing

Bug reports, fixes and ideas are all welcome.
Open an issue first for anything bigger than a small fix so we can agree on the shape before you spend time on it.

## Setting up

You need Node.js 24 or newer, pnpm, `glib-compile-schemas` and `zip`.

```bash
git clone https://github.com/Daniel-Brai/huddle.git
cd huddle
pnpm install
make build
```

`make install` installs the build for your user.
Log out and back in on Wayland to load the new code.
X11 users can press <kbd>Alt</kbd> <kbd>F2</kbd> and run `r` instead.

## Trying a change without logging out

`scripts/preview.sh` starts a headless GNOME Shell with Huddle loaded.
It runs on its own D-Bus with its own settings so it never touches your session.

```bash
make build
scripts/preview.sh start dark
scripts/preview.sh run gnome-text-editor
scripts/preview.sh run nautilus --new-window
scripts/preview.sh focus TextEditor
scripts/preview.sh keys Super_L Alt_L t
scripts/preview.sh focus Nautilus
scripts/preview.sh shot /tmp/stack.png
scripts/preview.sh stop
```

`scripts/preview.sh eval '<js>'` runs JavaScript inside that shell.
It's handy for reading window frames while you test.
The shell log is in the preview folder the start command prints.

## Checks

```bash
pnpm check
```

That runs the TypeScript compiler, ESLint, Prettier and the unit tests just like CI does.
A pull request needs all four to pass.

## Before you open a pull request

The checks can't catch these.
Each one can block a release.

- Undo everything in `disable()` that `enable()` created.
  An extension that leaves anything behind gets rejected on extensions.gnome.org.
- Check that a GNOME API exists before using it instead of checking the version number.
  One build runs on GNOME 45 to 51.
- Keep the compiled JavaScript readable.
  Reviewers on extensions.gnome.org read the output.
  Don't bundle or minify it.

## Keyboard first

Every action should work from the keyboard.
A new action gets a shortcut in `schemas/` and `src/keybindings/keybindings.constants.ts` so it shows up in the settings window where people can change it.
Check new default shortcuts against GNOME's own with this command so they don't clash.

```bash
for schema in org.gnome.desktop.wm.keybindings org.gnome.shell.keybindings org.gnome.mutter.keybindings org.gnome.settings-daemon.plugins.media-keys; do
    GSETTINGS_BACKEND=memory gsettings list-recursively "$schema"
done | grep -i "<super><alt>\|<alt><super>"
```

## Pull requests

Keep a pull request to one change.
Say what you tested it with: the GNOME version, the apps in the group and the kinds of group.
Add before and after screenshots for anything you can see.

## License

Huddle is licensed under the GPL 2.0 or later.
Anything you contribute is shared under the same license.
