#!/usr/bin/env perl
# Hledá nové akce v kalendářích pořadatelů a hlídá, jestli konference bez termínu už datum zveřejnily.
# Výsledek uloží do akce.js. Prošlé akce vyřadí. Když web zrovna nejede, zůstane z něj, co už máme.
# Bere jen název, datum, místo a odkaz. Ručně vedené akce jsou v data.js a mají přednost.
use strict; use warnings; use utf8;
use JSON::PP; use Encode; use POSIX 'strftime';
binmode STDOUT, ':utf8';
my $today = $ENV{DNES} || strftime('%Y-%m-%d', gmtime);
my $limit = sprintf '%04d%s', substr($today, 0, 4) + 2, substr($today, 4);
my %M; { my $i = 0; $M{$_} = ++$i for qw(ledna února března dubna května června července srpna září října listopadu prosince) }
my $MON = join '|', keys %M;

sub get { my $u = shift; open my $p, '-|', 'curl', '-sL', '--compressed', '--fail', '--max-time', '20', '--max-filesize', '5000000', '-A', 'Mozilla/5.0 (compatible; PPChub event reader)', $u or return ''; my $s = do { local $/; <$p> } // ''; close $p; decode('UTF-8', $s) }
sub text { my $s = shift // ''; $s =~ s/<!\[CDATA\[(.*?)\]\]>/$1/gs; $s =~ s/<[^>]+>/ /g;
  $s =~ s/&#(\d+);/chr $1/ge; $s =~ s/&#x([0-9a-f]+);/chr hex $1/gei; $s =~ s/&nbsp;/ /g; $s =~ s/&[mn]dash;/–/g; $s =~ s/&quot;/"/g; $s =~ s/&lt;/</g; $s =~ s/&gt;/>/g; $s =~ s/&amp;/&/g;
  $s =~ s/[\s\x{a0}]+/ /g; $s =~ s/^ | $//g; $s }
sub iso { my ($d, $m, $y) = @_; $m = $M{$m} || $m; $m =~ /^\d+$/ && $m >= 1 && $m <= 12 && $d >= 1 && $d <= 31 ? sprintf('%04d-%02d-%02d', $y, $m, $d) : '' }
sub ok { my ($a, $z) = @_; $a && $z && $a le $z && $z ge $today && $a lt $limit }

my (%old, %new);
if (open my $f, '<:raw', 'akce.js') { local $/; my $s = <$f>; if ($s =~ /const EVENTS_AUTO = (\[.*\]);/s) { my $l = eval { JSON::PP->new->utf8->decode($1) } || []; push @{$old{$_->[8]}}, $_ for @$l } }

# 1. Kalendář Tuesday.cz (RSS): datum je na konci názvu, místo na stránce akce
{ my $x = get('https://www.tuesday.cz/rss/akce/'); my (@l, $n);
  while ($x =~ /<item\b[^>]*>(.*?)<\/item>/gs) { my $i = $1; $n++;
    my ($t) = $i =~ /<title[^>]*>(.*?)<\/title>/s; my ($u) = $i =~ /<link[^>]*>(.*?)<\/link>/s; ($t, $u) = (text($t), text($u)); $u =~ s/\?.*//;
    next unless $u =~ m{^https://www\.tuesday\.cz/akce/[\w-]+/$} && $t =~ /^(.+) \((\d{1,2})\. (\d{1,2})\. (\d{4})\)$/;
    my ($name, $d) = ($1, iso($2, $3, $4));
    next unless ok($d, $d) && $name =~ /marketing|copywrit|video|brand|\bUX\b|obsah|content|linkedin|internet forum|webtop|PPC|reklam|\bSEO\b|sociáln|e-?commerce|analyti|AI transf/i && $name !~ /mzd|daň|účet|škol|\bHR\b|cyber/i;
    my $p = text(get($u)); my $on = $p =~ /Akce proběhne online/;
    my $c = $on ? 'Online' : $p =~ /Místo konání.{0,120}Praha/ ? 'Praha' : $p =~ /Místo konání.{0,120}Brno/ ? 'Brno' : 'Jinde';
    push @l, [$d, $d, $name, $c, '', ($on ? 'Online školení' : 'Konference') . ', pořádá Tuesday.cz.', $u, ($c eq 'Jinde' ? 'Místo najdeš na webu pořadatele.' : ''), 'tuesday'];
  }
  $new{tuesday} = \@l if $n }

# 2. Školení Holek z Marketingu (značky schema.org přímo ve stránce)
{ my $x = get('https://www.holkyzmarketingu.cz/skoleni/'); my (@l, $n);
  for my $b (split /<div class="events__item/, $x) {
    my ($y, $m, $dd) = $b =~ /itemprop="startDate" content="(\d{4})-(\d\d)-(\d\d)"/ or next; $n++;
    my ($u) = $b =~ m{itemprop="url" href="(https://www\.holkyzmarketingu\.cz/skoleni/[\w-]+/)"} or next;
    my ($t) = $b =~ /itemprop="name">(.*?)<\/h\d>/s; my ($h) = $b =~ /events__time">(.*?)<\/p>/s; my ($tags) = $b =~ /events__tags">(.*?)<\/div>/s;
    ($t, $h, $tags) = (text($t), text($h), text($tags)); my $d = iso($dd, $m, $y);
    next unless ok($d, $d) && $t =~ /PPC|Meta (?:reklam|kampa)|Google|\bGA4\b|Tag Manager|Sklik|reklam|kampa[nň]|metrik|report|\bSEO\b|copywrit|prompt/i;
    my $c = $tags =~ /online/i ? 'Online' : $tags =~ /Praha/ ? 'Praha' : $tags =~ /Brno/ ? 'Brno' : next;
    push @l, [$d, $d, $t, $c, '', ($c eq 'Online' ? 'Online školení' : 'Školení') . ($h =~ /^[\d: –-]+$/ ? ", $h" : '') . '. Pořádají Holky z Marketingu.', $u, '', 'holky'];
  }
  $new{holky} = \@l if $n }

# 3. Každoroční akce: hlídá se jen datum. Název, město, popis, web, jak datum na webu poznat
my $day = qr/(\d{1,2})\. ($MON) (20\d\d)/;
my @WATCH = (
  (map { [$$_[0], 'Praha', $$_[1], "https://www.$$_[2].cz/", qr/$day \d\d:\d\d ?–/] } ['PPC Restart', 'Pro PPCčkaře hlavní akce roku.', 'ppcrestart'], ['E-mail Restart', 'E-mailing a automatizace.', 'emailrestart'], ['Brand Restart', 'Budování a řízení značky.', 'brandrestart'], ['SEO Restart', 'Vyhledávání, které s PPC úzce souvisí.', 'seorestart'], ['AI Restart', 'AI v marketingu a ve firmách.', 'airestart'], ['Data Restart', 'Data a analytika.', 'datarestart']),
  ['Mergado Fest', 'Brno', 'E-commerce, data a výkonnostní reklama.', 'https://www.mergadofest.cz/', qr/Mergado ?Fest.{0,60}?$day/i],
  ['Shopcamp', 'Praha', 'Konference o e-commerce.', 'https://www.shopcamp.cz/', qr/SHOPCAMP – (\d{1,2})\. (\d{1,2})\. (20\d\d)/i],
  ['Marketing Festival', 'Brno', 'Velká marketingová konference s workshopy.', 'https://www.marketingfestival.cz/', qr/Marketing Festival 20\d\d (\d{1,2})\.–(\d{1,2})\. ($MON) (20\d\d)/],
  ['Brand Management', 'Praha', 'Konference o budování značky.', 'https://www.brandmanagement.cz/', 'ld'],
  ['Reshoper', 'Praha', 'Velká akce pro e-shopy.', 'https://www.reshoper.cz/', 'ld'],
);
for (@WATCH) { my ($n, $c, $tx, $u, $re) = @$_; my $x = get($u); if (!$x) { print "$n: web teď nejede\n"; next }
  my ($a, $z) = ('', '');
  if ($re eq 'ld') { ($a) = $x =~ /"startDate":\s*"(\d{4}-\d\d-\d\d)/; ($z) = $x =~ /"endDate":\s*"(\d{4}-\d\d-\d\d)/; $z ||= $a }
  else { $x =~ s/<(script|style)\b.*?<\/\1>//gs; my @m = text($x) =~ $re; if (@m == 4) { ($a, $z) = (iso($m[0], $m[2], $m[3]), iso($m[1], $m[2], $m[3])) } elsif (@m == 3) { $a = $z = iso(@m) } }
  print "$n: ", $a || 'datum nenalezeno', "\n";
  $new{$u} = [ok($a, $z) ? [$a, $z, $n, $c, '', $tx, $u, '', $u] : ()] }

my @all; my %src = (%old, %new);
for my $k (keys %src) { print "$k: beze změny, zdroj teď nejede\n" unless $new{$k}; push @all, grep { ok($_->[0], $_->[1]) } @{$src{$k}} }
@all = sort { $a->[0] cmp $b->[0] || $a->[6] cmp $b->[6] } @all;
die "Žádný zdroj akcí nejede, akce.js zůstává beze změny.\n" unless %new;
my $json = JSON::PP->new->ascii;
open my $o, '>:raw', 'akce.js' or die $!;
print $o encode 'UTF-8', "// Soubor píše scripts/akce.pl, ručně ho neupravuj.\nconst EVENTS_AT = '$today';\nconst EVENTS_AUTO = [\n" . join(",\n", map { '  ' . $json->encode($_) } @all) . "\n];\n";
close $o;
print "Celkem ", scalar @all, "\n"; print "  $_->[0] $_->[3] $_->[2]\n" for @all;
