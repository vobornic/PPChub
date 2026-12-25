#!/usr/bin/env perl
# Načte novinky z RSS kanálů a uloží je do news.js. Bere jen název, odkaz, datum a web.
# Když některý kanál zrovna nejede, zůstanou z něj starší novinky.
use strict; use warnings; use utf8;
use JSON::PP; use Encode; use Time::Local; use POSIX 'strftime';
binmode STDOUT, ':utf8';

my $KEEP = 120;   # kolik dní novinku držet
my $MAX  = 25;    # nejvíc novinek z jednoho webu
# název, kanál, povolený web, systém (prázdné = určí se podle názvu), jazyk, filtr názvu a kategorií, co vynechat
my @FEEDS = (
  ['uLab', 'https://www.ulab.rocks/feed/', 'ulab.rocks', '', 'cs', qr/./, undef],
  ['Hana Kobzová', 'https://hanakobzova.cz/feed/', 'hanakobzova.cz', '', 'cs', qr/./, undef],
  ['Digichef', 'https://digichef.cz/feed', 'digichef.cz', '', 'cs', qr/PPC|Google Ads|Sklik|Meta Ads|analytik/i, undef],
  ['Proficio', 'https://proficio.cz/feed/', 'proficio.cz', '', 'cs', qr/PPC|Google Ads|Sklik|Meta Ads|kampa[nň]|Performance Max/i, undef],
  ['Blog Seznamu', 'https://blog.seznam.cz/feed/', 'blog.seznam.cz', 'sklik', 'cs', qr/Sklik|Optimalizační tipy|kampa[nň]|cílení|Zboží\.cz|Seznam Nákupy/i, qr/Sreality|Mapy|Pro novináře|Sauto|\bHra\b|vánoční nákup/i],
  ['Petr Handlíř', 'https://petrhandlir.cz/feed/', 'petrhandlir.cz', 'meta', 'cs', qr/Meta Ads|Facebook|reklam|PNO|ROAS/i, undef],
  ['Google Ads blog', 'https://blog.google/products/ads-commerce/rss/', 'blog.google', 'google', 'en', qr/./, undef],
  ['PPC News Feed', 'https://ppcnewsfeed.com/feed/', 'ppcnewsfeed.com', 'google', 'en', qr/./, undef],
  ['Jon Loomer', 'https://www.jonloomer.com/feed/', 'jonloomer.com', 'meta', 'en', qr/./, undef],
  ['6clickz', 'https://www.6clickz.com/feed/', '6clickz.com', '', 'en', qr/./, undef],
);
my %MON; @MON{qw(Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec)} = 1 .. 12;
my $today = strftime('%Y-%m-%d', gmtime);
my $oldest = strftime('%Y-%m-%d', gmtime(time - $KEEP * 86400));

sub text { my $s = shift // ''; $s =~ s/<!\[CDATA\[(.*?)\]\]>/$1/gs; $s =~ s/<[^>]+>//g;
  for (1, 2) { $s =~ s/&#(\d+);/chr $1/ge; $s =~ s/&#x([0-9a-f]+);/chr hex $1/gei; $s =~ s/&quot;/"/g; $s =~ s/&apos;/'/g; $s =~ s/&nbsp;/ /g; $s =~ s/&lt;/</g; $s =~ s/&gt;/>/g; $s =~ s/&amp;/&/g }
  $s =~ s/[\s\x{a0}]+/ /g; $s =~ s/^ | $//g; $s }
sub day { my $s = shift // ''; return sprintf '%04d-%02d-%02d', $3, $MON{$2}, $1 if $s =~ /(\d{1,2}) (\w{3})\w* (20\d\d)/ && $MON{$2}; return $1 if $s =~ /(20\d\d-\d\d-\d\d)/; '' }

my %all;
if (open my $f, '<:raw', 'news.js') { local $/; my $old = <$f>; if ($old =~ /const NEWS = (\[.*\]);/s) { my $list = eval { JSON::PP->new->utf8->decode($1) } || []; $all{$_->{u}} = $_ for @$list } }

my $ok = 0;
for (@FEEDS) {
  my ($name, $feed, $site, $sys, $lang, $want, $skip) = @$_;
  open my $p, '-|', 'curl', '-sL', '--fail', '--max-time', '25', '--max-filesize', '5000000', '-A', 'Mozilla/5.0 (compatible; PPChub RSS reader)', $feed or next;
  my $xml = do { local $/; decode('UTF-8', <$p> // '') }; close $p;
  my $n = 0;
  while ($xml =~ /<item\b[^>]*>(.*?)<\/item>/gs) {
    my $i = $1; my ($t) = $i =~ /<title[^>]*>(.*?)<\/title>/s; my ($u) = $i =~ /<link[^>]*>(.*?)<\/link>/s; my ($d) = $i =~ /<pubDate>(.*?)<\/pubDate>/s;
    my $cat = join ' ', map { text($_) } $i =~ /<category[^>]*>(.*?)<\/category>/gs;
    ($t, $u, $d) = (text($t), text($u), day($d)); $u =~ s/[?&]utm_[^#]*//;
    next unless $t && $d && $u =~ m{^https://(?:www\.)?\Q$site\E/[^\s"'<>]*$};
    next if $d lt $oldest || $d gt $today || "$t $cat" !~ $want || ($skip && "$t $cat" =~ $skip);
    my $s = $sys || ($t =~ /sklik|seznam/i ? 'sklik' : $t =~ /\bmeta\b|facebook|instagram/i ? 'meta' : $t =~ /google|pmax|performance max|demand gen|ai max/i ? 'google' : '');
    $all{$u} = { t => $t, u => $u, d => $d, w => $name, s => $s, l => $lang }; $n++;
  }
  $ok++ if $xml =~ /<item\b/;
  print "$name: $n", ($xml =~ /<item\b/ ? '' : ' (kanál teď nejede)'), "\n";
}
die "Nejede ani polovina kanálů, news.js zůstává beze změny.\n" if $ok < @FEEDS / 2;

my %per;
my @list = grep { $_->{d} ge $oldest && $per{$_->{w}}++ < $MAX } sort { $b->{d} cmp $a->{d} || $a->{u} cmp $b->{u} } values %all;
my $json = JSON::PP->new->ascii->canonical;
open my $o, '>:raw', 'news.js' or die $!;
print $o encode "UTF-8", "// Soubor píše scripts/novinky.pl, ručně ho neupravuj.\nconst NEWS_AT = '$today';\nconst NEWS = [\n" . join(",\n", map { '  ' . $json->encode($_) } @list) . "\n];\n";
close $o;
print "Celkem ", scalar @list, "\n";
