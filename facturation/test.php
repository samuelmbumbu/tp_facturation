<?php
$hash = '$2y$10$KcFz8JYPQOEGZv1r5Fhrj.uZCgdfg7XS3eWLBBDb8IimczvANg0ia';
echo password_verify('admin123', $hash) ? 'OK' : 'NON';