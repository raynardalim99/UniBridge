@echo off
title NTCUST Job Portal (InterLink)
echo ==============================================================
echo  NTCUST International Student Job Portal (InterLink)
echo ==============================================================
echo.
echo [1/3] Menuju folder project...
cd /d "c:\Users\Raynard Alim\OneDrive\Documents\cari kerja"
echo.
echo [2/3] Membuka web browser ke http://localhost:3000...
start http://localhost:3000
echo.
echo [3/3] Memulai server Node.js...
echo JANGAN TUTUP jendela terminal ini selama Anda menggunakan web portal!
echo.
node server.js
pause
