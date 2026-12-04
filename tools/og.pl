#!/usr/bin/env perl
# Renders social preview cards and app icons with headless Chromium.
#
#   perl tools/og.pl            (or: nix run .#og)
#
# Writes, into src/assets/ (commit them; the normal build only copies them):
#   og/<page>.png                 1200x630 card per indexed page, in that page's colours:
#                                 the logo, its catalogue number and its share title (SHARE)
#   icons/icon-{180,192,512}.png  apple-touch-icon and web manifest icons: the tick on tangerine
#
# Run it after adding a page or changing a page's SHARE title or colour. Set CHROMIUM to
# the browser binary if `chromium` is not on PATH. tools/build.pl falls back to
# og/index.png for pages without a card, so forgetting is not fatal.
use strict; use warnings; use utf8;
use File::Basename qw(dirname);
use File::Path qw(make_path);
use File::Temp qw(tempdir);
use Cwd qw(abs_path);

my $ROOT   = dirname(dirname(abs_path($0)));
my $SRC    = "$ROOT/src";
my $ASSETS = "$SRC/assets";
my $CHROME = $ENV{CHROMIUM} || 'chromium';
delete $ENV{LD_LIBRARY_PATH};   # foreign libs here break Nix-built Chromium
my $TMP = tempdir(CLEANUP => 1);
binmode STDOUT, ':utf8';

my $INK = '#1d1a17'; my $PAPER = '#fffaf3';

sub slurp { my $p = shift; local $/; open my $f, '<:utf8', $p or die "$p: $!\n"; <$f> }

# Relief colour for the logo: paper where it reads at large sizes (3:1), else ink.
sub lum {
  my @c = map { my $v = hex($_) / 255; $v <= 0.03928 ? $v / 12.92 : (($v + 0.055) / 1.055) ** 2.4 } shift =~ /^#?(..)(..)(..)$/;
  return 0.2126 * $c[0] + 0.7152 * $c[1] + 0.0722 * $c[2];
}
sub relief { my $g = lum(shift); (lum($PAPER) + 0.05) / ($g + 0.05) >= 3 ? $PAPER : $INK }

# The logo exactly as the header draws it: tick in a box, then the word with a falling t.
my ($tick) = slurp("$SRC/templates/partials/logo.html") =~ m{(<svg class="logo-check".*?</svg>)}s or die "No tick in logo partial\n";
my $fonts = qq{\@font-face { font-family: Bagel; src: url("file://$ASSETS/fonts/bagel-fat-one-400-latin.woff2"); }\n}
          . qq{\@font-face { font-family: Jost; font-weight: 100 900; src: url("file://$ASSETS/fonts/jost-latin.woff2"); }\n};
my $tickcss = <<"CSS";
.logo-check { display: inline-block; width: .78em; height: .78em; margin-right: .12em; vertical-align: -.02em; overflow: visible; rotate: -4deg; }
.logo-check g { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.logo-check .edge { stroke: $INK; stroke-width: 5.6; } .logo-check .ink { stroke: #22c55e; stroke-width: 3.6; }
.logo-check .box-edge { stroke: $INK; stroke-width: 4.8; } .logo-check .box { stroke: $PAPER; stroke-width: 2.6; }
CSS

sub shoot {
  my ($html, $out, $w, $h) = @_;
  my $file = "$TMP/card.html";
  open my $o, '>:utf8', $file or die $!; print $o $html; close $o;
  make_path(dirname($out));
  unlink $out;
  open my $err, '>&', \*STDERR; open STDERR, '>', '/dev/null';   # Chromium is chatty
  my $rc = system($CHROME, '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--force-device-scale-factor=1',
         '--allow-file-access-from-files', "--window-size=$w,$h", '--virtual-time-budget=2000', "--screenshot=$out", "file://$file");
  open STDERR, '>&', $err;
  $rc == 0 && -s $out or die "Chromium failed for $out. Is it installed? Set CHROMIUM=/path/to/chromium.\n";
  print "wrote ", substr($out, length($ROOT) + 1), "\n";
}

sub card {
  my (%c) = @_;
  my $logo = relief($c{ground});
  return <<"HTML";
<!doctype html><html><head><meta charset="utf-8"><style>
$fonts$tickcss
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { background: $c{ground}; color: $c{fg}; font-family: Jost; padding: 64px 72px; display: flex; flex-direction: column; }
.logo { font-family: Bagel; font-size: 168px; line-height: .86; color: $logo; letter-spacing: -.02em; padding-bottom: .16em; margin-left: -.04em; white-space: nowrap; }
.fall { display: inline-block; margin-left: -.07em; transform-origin: 0 100%; rotate: 14deg; translate: 0 .08em; }
.cat { display: flex; justify-content: space-between; font-weight: 560; font-size: 26px; letter-spacing: .02em; padding-bottom: 14px; border-bottom: 3px solid $c{fg}; }
h1 { margin: auto 0 0; font-weight: 700; font-size: 76px; line-height: 1.02; letter-spacing: -.01em; max-width: 15ch; text-wrap: balance; }
</style></head><body>
<div class="logo">$tick slopgelos<span class="fall">t</span></div>
<div class="cat"><span>$c{cat}</span><span>slopgelost.nl</span></div>
<h1>$c{title}</h1>
</body></html>
HTML
}

# One card per indexed page
for my $file (sort glob "$SRC/pages/*.html") {
  my ($name) = $file =~ m#/([\w-]+)\.html$#;
  my $s = slurp($file); my %m;
  while ($s =~ /^<!--(\w+): (.*?)-->$/mg) { $m{$1} = $2 }
  next if $m{NOINDEX};
  # "SG-003 · Track 2 · Problemen? Slopgelost" -> "SG-003 · Track 2"
  my ($cat) = $s =~ m{<p class="cat"><span>(.*?)</span>} or die "pages/$name: no catalogue line\n";
  $cat = join ' · ', (split / · /, $cat)[0, 1];
  shoot(card(ground => $m{GROUND}, fg => $m{INK} eq 'light' ? $PAPER : $INK, cat => $cat, title => $m{SHARE} // $m{TITLE}),
        "$ASSETS/og/$name.png", 1200, 630);
}

# Icons: the tick in its box on tangerine, for platforms that want a raster icon
for my $size (180, 192, 512) {
  my $html = qq{<!doctype html><html><head><style>$tickcss html,body{margin:0;width:${size}px;height:${size}px;background:#ec5b0e;overflow:hidden}}
           . qq{body{display:grid;place-items:center}.logo-check{width:66%;height:66%;margin:0}</style></head>}
           . qq{<body>$tick</body></html>};
  shoot($html, "$ASSETS/icons/icon-$size.png", $size, $size);
}
