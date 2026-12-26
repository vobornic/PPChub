#!/usr/bin/env perl
# Načte aktuální ceny placených kurzů z jejich webů a zapíše je do kurzy.js.
# Kurz, jehož stránka třikrát po sobě vrátí 404 nebo 410, se na webu schová. Když cenu nenajde, nechá poslední známou.
use strict; use warnings; use utf8;
use JSON::PP; use Encode; use POSIX 'strftime';
binmode STDOUT, ':utf8';
my $N = qr/(\d{1,3}(?:[ .]\d{3})+|\d{3,6})/;
# klíč kurzu z data.js, adresa, kde cena na stránce je, jak ji napsat (NN = cena)
my @C = (
  ['zaklady-ppc-reklamy', 'https://www.seduo.cz/zaklady-ppc-reklamy', qr/$N Kč s DPH Celková/, 'NN Kč'],
  ['skoleni-ppc', 'https://www.primakurzyonline.cz/skoleni-ppc', qr/Cena kurzu: $N Kč/, 'NN Kč'],
  ['rekvalifikacni-kurz-online-marketing', 'https://orangeacademy.cz/kurzy-marketingu/rekvalifikacni-kurz-online-marketing', qr/$N Kč objednat Online/, 'NN Kč'],
  ['skoleni-google-analytics-a-vykonnostni-marketing/', 'https://www.optimalizovany-web.cz/skoleni-google-analytics-a-vykonnostni-marketing/', qr/Cena \(bez DPH\): $N Kč/, 'NN Kč bez DPH'],
  ['ppc-bootcamp/', 'https://www.ulab.rocks/ppc-bootcamp/', qr/Délka modulu: \d+ hodin $N Kč Cena uvedena bez DPH/, 'NN Kč bez DPH za modul'],
  ['ppc-pro-zacatecniky', 'https://skillmea.cz/online-kurzy/ppc-pro-zacatecniky', qr/Koupit samostatný kurz $N(?:,00)? Kč/, 'NN Kč'],
  ['vykonnostni-akademie/', 'https://www.martinamachalova.cz/vykonnostni-akademie/', qr/Cena akademie $N Kč S dotací.{0,120}? $N Kč/, 'NN Kč, s dotací NN Kč'],
  ['komplexni-kurz-ppc-reklamy/', 'https://pavelrehak.com/komplexni-kurz-ppc-reklamy/', qr/$N Kč $N Kč s dotací ÚP/, 'NN Kč, s dotací NN Kč'],
  ['digisemestr.cz/', 'https://digisemestr.cz/', qr/$N Kč · bez DPH $N Kč/, 'NN Kč bez DPH, NN Kč s DPH'],
);
sub text { my $s = shift; $s =~ s/<(script|style)\b.*?<\/\1>//gs; $s =~ s/<[^>]+>/ /g; $s =~ s/&nbsp;|&#160;|[\x{a0}\x{202f}]/ /g; $s =~ s/&middot;/·/g; $s =~ s/\s+/ /g; $s }
sub kc { my $n = shift; $n =~ s/\D//g; return if $n < 200 || $n > 200000; $n =~ s/(\d)(?=(\d{3})+$)/$1 /g; $n }

my ($price, $miss) = ({}, {});
if (open my $f, '<:raw', 'kurzy.js') { local $/; my $s = <$f>; my $j = JSON::PP->new->utf8;
  $price = eval { $j->decode($1) } || {} if $s =~ /COURSE_PRICES = (\{.*?\});/s; $miss = eval { $j->decode($1) } || {} if $s =~ /COURSE_MISSING = (\{.*?\});/s }
my $ok = 0;
for (@C) { my ($k, $u, $re, $f) = @$_;
  open my $p, '-|', 'curl', '-sL', '--compressed', '--max-time', '20', '--max-filesize', '5000000', '-w', '\n%{http_code}', '-A', 'Mozilla/5.0 (compatible; PPChub price check)', $u or next;
  my $s = decode('UTF-8', do { local $/; <$p> } // ''); close $p; my $code = $s =~ s/\n(\d{3})$// ? $1 : 0;
  if ($code == 404 || $code == 410) { $miss->{$k}++; print "$k: stránka zmizela ($miss->{$k}×)\n"; next }
  if ($code != 200) { print "$k: web teď nejede ($code)\n"; next }
  delete $miss->{$k}; $ok++;
  my @n = map { defined ? kc($_) : () } text($s) =~ $re; my $need = () = $f =~ /NN/g;
  if (@n != $need) { print "$k: cena nenalezena, zůstává ", $price->{$k} // 'ta z data.js', "\n"; next }
  my $t = $f; $t =~ s/NN/shift @n/ge; print "$k: $t", (($price->{$k} // $t) ne $t ? " (dřív $price->{$k})" : ''), "\n"; $price->{$k} = $t;
}
die "Neodpovídá žádný web, kurzy.js zůstává beze změny.\n" unless $ok;
my $j = JSON::PP->new->ascii->canonical; my $d = strftime('%Y-%m-%d', gmtime);
open my $o, '>:raw', 'kurzy.js' or die $!;
print $o "// Soubor pise scripts/kurzy.pl, rucne ho neupravuj.\nconst PRICES_AT = '$d';\nconst COURSE_PRICES = ", $j->encode($price), ";\nconst COURSE_MISSING = ", $j->encode($miss), ";\n";
close $o;
