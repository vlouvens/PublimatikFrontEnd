@echo off
echo Correction automatique des pages admin avec erreurs JSX...
echo.

rem Page themes - correction finale
echo Corrigection themes page...
powershell -Command "(Get-Content 'app\\admin\\themes\\page.tsx') -replace '    </ModernAdminLayout>', '    </div>' | Set-Content 'app\\admin\\themes\\page.tsx'"

rem Page media - correction finale  
echo Correction media page...
powershell -Command "(Get-Content 'app\\admin\\media\\page.tsx') -replace '    </ModernAdminLayout>', '    </div>' | Set-Content 'app\\admin\\media\\page.tsx'"

rem Page navigation - correction finale
echo Correction navigation page...  
powershell -Command "(Get-Content 'app\\admin\\navigation\\page.tsx') -replace '    </ModernAdminLayout>', '    </div>' | Set-Content 'app\\admin\\navigation\\page.tsx'"

rem Page pages - correction finale
echo Correction pages page...
powershell -Command "(Get-Content 'app\\admin\\pages\\page.tsx') -replace '    </ModernAdminLayout>', '    </div>' | Set-Content 'app\\admin\\pages\\page.tsx'"

rem Page database - correction finale  
echo Correction database page...
powershell -Command "(Get-Content 'app\\admin\\database\\page.tsx') -replace '    </ModernAdminLayout>', '    </div>' | Set-Content 'app\\admin\\database\\page.tsx'"

echo.
echo Toutes les corrections appliquees !
pause
