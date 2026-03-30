!macro customInit
  ; Try graceful close first via window message
  FindWindow $0 "" "Task Tracker"
  ${If} $0 != 0
    SendMessage $0 ${WM_CLOSE} 0 0
    Sleep 1000
  ${EndIf}

  ; Force kill by process name
  ExecWait '"$SYSDIR\taskkill.exe" /F /IM "Task Tracker.exe" /T'
  Sleep 2000
!macroend
