
<?php

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

function requireLogin($allowedRoles = []) {

    if (!isset($_SESSION["user_id"])) {
        header("Location: login.html");
        exit();
    }

    if (!empty($allowedRoles) &&
        !in_array($_SESSION["role"], $allowedRoles, true)) {

        http_response_code(403);
        exit("Access Denied");
    }
}

?>
