@echo off
title XBI-Gov Government Intelligence BI Platform
cd /d %~dp0
echo =======================================================================
echo        XBI-Gov: Executive Government Intelligence BI Platform
echo =======================================================================
echo Starting BI Platform on http://127.0.0.1:5000 ...
python -m api.app
pause

