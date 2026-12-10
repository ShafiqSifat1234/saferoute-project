<?php
// Usage: php scripts/seed.php   (creates fictional demo accounts; password: Demo#1234)
require __DIR__ . '/../src/bootstrap.php';
$h = password_hash('Demo#1234', PASSWORD_DEFAULT);
$st = db()->prepare('INSERT IGNORE INTO users (name,email,password_hash,role,unit_id) VALUES (?,?,?,?,?)');
foreach ([['Mina Park','resident@demo.test','resident',null],['Olivia Operator','operator@demo.test','operator',null],
          ['Sam Supervisor','supervisor@demo.test','supervisor',null],['Fire Unit Member','unit@demo.test','unit',1],
          ['Ada Admin','admin@demo.test','admin',null]] as [$n,$e,$r,$u]) $st->execute([$n,$e,$h,$r,$u]);
echo "Seeded demo users.\n";
