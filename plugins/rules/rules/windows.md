On Windows, Bash is Git Bash (MSYS). It rewrites an argument starting with `/` into a
Windows path. To pass it unchanged, use PowerShell or prefix `MSYS_NO_PATHCONV=1`.
A path in code or a string handed to a Windows program such as Python or Node needs
the Windows form, `C:/`, not `/c/`.
