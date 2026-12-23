; MDView NSIS hooks — register Markdown associations so the app appears in
; “Open with” / Default apps. Windows 10/11 still require the user to choose
; MDView as the default (Settings → Apps → Default apps).

!macro NSIS_HOOK_POSTINSTALL
  WriteRegStr SHCTX "Software\Classes\MDView.Markdown" "" "Markdown Document"
  WriteRegStr SHCTX "Software\Classes\MDView.Markdown\DefaultIcon" "" "$INSTDIR\${MAINBINARYNAME}.exe,0"
  WriteRegStr SHCTX "Software\Classes\MDView.Markdown\shell\open\command" "" '"$INSTDIR\${MAINBINARYNAME}.exe" "%1"'

  WriteRegStr SHCTX "Software\Classes\.md\OpenWithProgids" "MDView.Markdown" ""
  WriteRegStr SHCTX "Software\Classes\.markdown\OpenWithProgids" "MDView.Markdown" ""
  WriteRegStr SHCTX "Software\Classes\.mdown\OpenWithProgids" "MDView.Markdown" ""
  WriteRegStr SHCTX "Software\Classes\.mkd\OpenWithProgids" "MDView.Markdown" ""

  WriteRegStr SHCTX "Software\Classes\Applications\${MAINBINARYNAME}.exe" "FriendlyAppName" "MDView"
  WriteRegStr SHCTX "Software\Classes\Applications\${MAINBINARYNAME}.exe\DefaultIcon" "" "$INSTDIR\${MAINBINARYNAME}.exe,0"
  WriteRegStr SHCTX "Software\Classes\Applications\${MAINBINARYNAME}.exe\shell\open\command" "" '"$INSTDIR\${MAINBINARYNAME}.exe" "%1"'
  WriteRegStr SHCTX "Software\Classes\Applications\${MAINBINARYNAME}.exe\SupportedTypes" ".md" ""
  WriteRegStr SHCTX "Software\Classes\Applications\${MAINBINARYNAME}.exe\SupportedTypes" ".markdown" ""

  WriteRegStr SHCTX "Software\MDView\Capabilities" "ApplicationName" "MDView"
  WriteRegStr SHCTX "Software\MDView\Capabilities" "ApplicationDescription" "Lightweight Markdown editor"
  WriteRegStr SHCTX "Software\MDView\Capabilities\FileAssociations" ".md" "MDView.Markdown"
  WriteRegStr SHCTX "Software\MDView\Capabilities\FileAssociations" ".markdown" "MDView.Markdown"
  WriteRegStr SHCTX "Software\MDView\Capabilities\FileAssociations" ".mdown" "MDView.Markdown"
  WriteRegStr SHCTX "Software\MDView\Capabilities\FileAssociations" ".mkd" "MDView.Markdown"
  WriteRegStr SHCTX "Software\RegisteredApplications" "MDView" "Software\MDView\Capabilities"
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  DeleteRegKey SHCTX "Software\Classes\MDView.Markdown"
  DeleteRegValue SHCTX "Software\Classes\.md\OpenWithProgids" "MDView.Markdown"
  DeleteRegValue SHCTX "Software\Classes\.markdown\OpenWithProgids" "MDView.Markdown"
  DeleteRegValue SHCTX "Software\Classes\.mdown\OpenWithProgids" "MDView.Markdown"
  DeleteRegValue SHCTX "Software\Classes\.mkd\OpenWithProgids" "MDView.Markdown"
  DeleteRegKey SHCTX "Software\Classes\Applications\${MAINBINARYNAME}.exe"
  DeleteRegKey SHCTX "Software\MDView"
  DeleteRegValue SHCTX "Software\RegisteredApplications" "MDView"
!macroend
