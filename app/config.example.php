<?php
// Kopieer dit bestand naar app/config.php en vul de waarden in.
// app/config.php staat NIET in git (bevat geheime sleutels).
return [
    // Volledige adres van de site, zonder / aan het eind
    'base_url' => 'https://www.ixtasterk.nl',

    // Database. Op mijn.host: MySQL (gegevens uit DirectAdmin).
    // Lokaal testen kan met SQLite: 'dsn' => 'sqlite:' . __DIR__ . '/../storage/site.sqlite'
    'db' => [
        'dsn'  => 'mysql:host=localhost;dbname=JOUW_DATABASE;charset=utf8mb4',
        'user' => 'JOUW_DB_GEBRUIKER',
        'pass' => 'JOUW_DB_WACHTWOORD',
    ],

    // Mollie API-sleutel (Mollie Dashboard > Developers > API keys).
    // Begin met de test_... sleutel. Leeg laten = demo-modus (nep-betaling, alleen om te testen).
    'mollie_api_key' => '',

    // Demo-betalingen toestaan als er geen Mollie-sleutel is. Zet op false op de echte site!
    'demo_payments' => false,

    // Leeftijdsgroepen die de site kent (alleen groepen met modules worden getoond)
    'age_groups' => ['6-8', '8-10', '10-12', '12-14'],

    // Contact, getoond in de voettekst
    'contact_email' => 'info@ixtasterk.nl',
];
