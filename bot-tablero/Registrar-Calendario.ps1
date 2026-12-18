# Ejecutar una sola vez en la PC de OneDrive cuando se autorice la instalación.
$ErrorActionPreference = "Stop"
$python = (Get-Command python.exe).Source
$script = Join-Path $PSScriptRoot 'calendario.py'
$accion = New-ScheduledTaskAction -Execute $python -Argument ('"' + $script + '"')
$opciones = New-ScheduledTaskSettingsSet -StartWhenAvailable -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 10)
# El proceso también recupera una preparación pendiente tras un reinicio.
$trigger = New-ScheduledTaskTrigger -Daily -At '09:00'
$tarea = 'TableroAgencia - Preparar afiches'
if (Get-ScheduledTask -TaskName $tarea -ErrorAction SilentlyContinue) {
    throw "Ya existe la tarea. No se modificó."
}
Register-ScheduledTask -TaskName $tarea -Action $accion -Trigger $trigger -Settings $opciones -Description 'Verifica las carpetas del mes y desde el 25 prepara el siguiente. Sin conexión a Supabase.'
