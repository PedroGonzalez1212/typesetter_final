<?php
/*
 * !!! DELETE AFTER USE / BORRAR DESPUÉS DE USAR !!!
 * Muestra la hora del servidor y el valor de LAUNCH_TIMESTAMP para el .htaccess.
 */
header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');

$launch = new DateTimeImmutable('2026-12-23 11:00:00', new DateTimeZone('America/Argentina/Buenos_Aires'));

echo "!!! DELETE AFTER USE / BORRAR DESPUES DE USAR !!!\n\n";

echo "Hora del servidor (PHP): " . date('Y-m-d H:i:s T e') . "\n";
echo "Zona horaria de PHP:     " . date_default_timezone_get() . "\n";
echo "Lanzamiento objetivo:    " . $launch->format('Y-m-d H:i:s T') . " (America/Argentina/Buenos_Aires)\n";
echo "Lanzamiento en UTC:      " . $launch->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s') . "\n\n";

// 1) Conversión usando la zona horaria de PHP
$phpTs = $launch->setTimezone(new DateTimeZone(date_default_timezone_get()))->format('YmdHis');

// 2) Conversión usando la zona del SISTEMA OPERATIVO (la que usa Apache en %{TIME}),
//    que puede diferir de la de PHP. Requiere shell_exec habilitado.
$osTs = null;
$osInfo = 'no disponible (shell_exec deshabilitado)';
$disabled = array_map('trim', explode(',', (string) ini_get('disable_functions')));
if (function_exists('shell_exec') && !in_array('shell_exec', $disabled, true)) {
    $ts = (int) $launch->getTimestamp();
    $z = trim((string) @shell_exec('date -d @' . $ts . ' +%z 2>&1'));   // ej: -0300
    $osDate = trim((string) @shell_exec('date 2>&1'));
    if (preg_match('/^([+-])(\d{2})(\d{2})$/', $z, $m)) {
        $off = ($m[1] === '-' ? -1 : 1) * ($m[2] * 3600 + $m[3] * 60);
        $osTs = gmdate('YmdHis', $ts + $off);
        $osInfo = "$osDate (offset en esa fecha: $z)";
    } else {
        $osInfo = "no se pudo leer ($osDate / $z)";
    }
}
echo "Hora del sistema (date): $osInfo\n\n";

echo "LAUNCH_TIMESTAMP según zona de PHP:     $phpTs\n";
echo "LAUNCH_TIMESTAMP según zona del sistema: " . ($osTs !== null ? $osTs : 'n/d') . "\n\n";

if ($osTs !== null && $osTs !== $phpTs) {
    echo "ATENCION: PHP y el sistema usan zonas distintas. Apache usa la del SISTEMA:\n";
    echo "  -> usa $osTs\n";
} else {
    echo "Valor a poner en .htaccess (RewriteCond %{TIME} <VALOR):\n";
    echo "  -> " . ($osTs !== null ? $osTs : $phpTs) . "\n";
}
echo "\nVerifica igual con la prueba de staging (LAUNCH.md, paso 3).\n";
