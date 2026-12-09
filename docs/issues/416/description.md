Error
Exception in quickFilters.Worker.createFilter: msgWindow is not defined

Environment

    Thunderbird 162.0 (64-bit), Flatpak (thunderbird-flatpak 1.0)
    quickFilters 6.15.1
    OS: Kubuntu, KDE Plasma 6 (Wayland)

What happens
Filter creation throws the exception above, and no filter is created.

Likely cause
This looks like the same Thunderbird 162 change that broke QuickFolders
(RealRaven2000/QuickFolders#728): the copy service now takes a boolean
isUserAction flag where it used to take a messageWindow argument, so the
global msgWindow is no longer defined.

Thanks for keeping both add-ons alive.