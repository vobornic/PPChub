#!/usr/bin/env perl
# Projde všechny odkazy v data.js a vypíše ty, které už nevedou nikam.
# Weby, které roboty odmítají (403, 429 a podobně), nehlásí: v prohlížeči většinou fungují.
use strict; use warnings;
open my $f, '<:raw', 'data.js' or die $!; my $js = do { local $/; <$f> }; close $f;
my %c; $c{$1} = $2 while $js =~ /\b([A-Za-z]+) = '(https:[^']*)'/g;
my (%url, $m);
while ($js =~ /(?:\b([A-Za-z]+) \+ )?'([^'\n]*)'/g) {
  my ($k, $s) = ($1, $2); my $u = $k && $c{$k} ? $c{$k} . $s : $s;
  $url{$u} = $u if $u =~ m{^https://\S+$} && !grep { $_ eq $u } values %c;
}
my ($vid) = $js =~ /const VIDEOS = \[(.*?)\n\];/s; my ($pod) = $js =~ /const PODCASTS = \[(.*?)\n\];/s;
while ($vid =~ /^  \['([\w-]{11})'/gm) { my $u = "https://www.youtube.com/watch?v=$1"; $url{$u} = "https://www.youtube.com/oembed?format=json&url=$u" }
while ($pod =~ /^  \['(\w{22})'/gm) { my $u = "https://open.spotify.com/show/$1"; $url{$u} = "https://open.spotify.com/oembed?url=$u" }

sub check {   # vrátí stav pro každou adresu, 12 najednou
  my @u = @_; my %s;
  open my $o, '>', 'odkazy.tmp' or die $!; print $o map { "$_ $url{$_}\n" } @u; close $o;
  open my $p, '-|', q{xargs -P12 -L1 sh -c 'printf "%s %s\n" "$0" "$(curl -sL -o /dev/null -m 15 --max-redirs 8 -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) PPChub link check" -w "%{http_code}" "$1")"' < odkazy.tmp} or die $!;
  while (<$p>) { $s{$1} = $2 if /^(\S+) (\d{3})/ } close $p; unlink 'odkazy.tmp'; %s;
}
my $bad = sub { $_[0] =~ /^(000|404|410|5\d\d)$/ };
my %s = check(sort keys %url);
my @again = grep { $bad->($s{$_} // '000') } sort keys %url;
if (@again) { sleep 5; %s = (%s, check(@again)) }
my @dead = grep { $bad->($s{$_} // '000') } sort keys %url;
my %n; $n{$s{$_} // '000'}++ for keys %url;
print STDERR "Zkontrolováno ", scalar keys %url, ": ", join(', ', map { "$_ = $n{$_}" } sort keys %n), "\n";
print "- $_ (", ($s{$_} eq '000' ? 'neodpovídá' : $s{$_}), ")\n" for @dead;
