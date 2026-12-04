#!/usr/bin/env perl
# Slopgelost site builder. No dependencies beyond core Perl.
#
#   perl tools/build.pl          build src/ into dist/
#
# src/pages/<name>.html   -> dist/<name>.html, served at /<name>  (index -> /, 404 stays 404.html)
# src/styles/*.css        -> dist/assets/site.css   (concatenated in filename order)
# src/scripts/*.js        -> dist/assets/site.js    (concatenated in filename order)
# src/assets/**           -> dist/assets/**         (copied as is), src/favicon.ico -> dist/
# also: sitemap.xml, robots.txt, site.webmanifest, _headers, _redirects, and per-page
# canonical / Open Graph / Twitter / JSON-LD tags. The domain is $SITE below.
#
# Templates live in src/templates/. {{KEY}} inserts a value, {{> name}} inserts
# src/templates/partials/<name>.html. An unknown key is a build error.
# Pages start with meta lines shaped exactly like <!--KEY: value-->, then the inside of
# the cover (catalogue line, portrait, single), then <!--MAIN-->, then <main>.
# Write every URL relative to the site root (cases.html, assets/x.svg); the build
# makes them root-absolute and drops .html.
use strict; use warnings; use utf8;
use File::Basename qw(dirname);
use File::Path qw(make_path remove_tree);
use File::Find qw(find);
use File::Copy qw(copy);
use Cwd qw(abs_path);
use JSON::PP;
use Digest::SHA ();

my $ROOT = dirname(dirname(abs_path($0)));
my $SRC  = "$ROOT/src";
my $OUT  = "$ROOT/dist";
my $TPL  = "$SRC/templates";

my @TRACKS = qw(diensten cases werkwijze contact team);   # the tracklist, in order

binmode STDOUT, ':utf8';

# ---------- helpers ----------
sub slurp { my $p = shift; local $/; open my $f, '<:utf8', $p or die "$p: $!\n"; <$f> }
sub spew {
  my ($p, $s) = @_;
  make_path(dirname($p));
  open my $o, '>:utf8', $p or die "$p: $!\n"; print $o $s; close $o;
}
sub meta {
  my $s = shift; my %m;
  while ($s =~ /^<!--(\w+): (.*?)-->$/mg) { $m{$1} = $2 }
  $s =~ s/^<!--\w+: .*?-->\n//mg; $s =~ s/\A\n+//;
  return (\%m, $s);
}
sub esc { my $s = shift // ''; $s =~ s/&(?!\w+;|#)/&amp;/g; $s =~ s/"/&quot;/g; $s =~ s/</&lt;/g; $s }

my %partial;
sub render {
  my ($tpl, $v, $where) = @_;
  $tpl =~ s{\{\{> ([\w-]+)\}\}}{
    my $name = $1;
    $partial{$name} //= slurp("$TPL/partials/$name.html") =~ s/\n\z//r;
    render($partial{$name}, $v, "partial $name")
  }ge;
  $tpl =~ s{\{\{(\w+)\}\}}{
    my $k = $1; exists $v->{$k} ? $v->{$k} // '' : die "Unknown {{$k}} in $where\n"
  }ge;
  return $tpl;
}

# ---------- URLs ----------
# Sources link to site files relative to the root: cases.html, assets/x.svg.
# Public URLs have no .html and no trailing slash:
#   index.html -> /    cases.html -> /cases    assets/x.svg -> /assets/x.svg
# The page itself is written as dist/cases.html; the host serves it at /cases.
sub clean_path {
  my $p = shift =~ s{^/}{}r;
  return "/$p" unless $p =~ s/\.html$//;
  return $p eq 'index' ? '/' : "/$p";
}
sub links {
  my $html = shift;
  $html =~ s{\b(href|src)="(?![a-z][a-z0-9+.-]*:|#)([^"#?]+)([^"]*)"}{$1="@{[clean_path($2)]}$3"}g;
  return $html;
}

# ---------- SEO ----------
my $SITE    = 'https://slopgelost.nl';
my $NAME    = 'Slopgelost';
my $TAGLINE = 'Wij maken websites. Heel veel websites.';
my $LOCALE  = 'nl_NL';
my $GITHUB  = 'https://github.com/JeroenoBoy/slopgelost';
my $json    = JSON::PP->new->canonical;
my @sitemap;   # page paths

sub url_for { $SITE . clean_path(shift) }
sub og_image {
  my $name = shift;
  return -f "$SRC/assets/og/$name.png" ? "$SITE/assets/og/$name.png" : "$SITE/assets/og/index.png";
}
sub plain {
  my $s = shift // '';
  $s =~ s/<[^>]+>//g; $s =~ s/&amp;/&/g; $s =~ s/&quot;/"/g; $s =~ s/&#39;|&rsquo;|&lsquo;/'/g;
  $s =~ s/&ldquo;|&rdquo;/"/g; $s =~ s/&shy;//g; $s =~ s/&middot;/·/g; $s =~ s/&nbsp;/ /g;
  $s =~ s/\s+/ /g; $s =~ s/^ | $//g; $s
}

my %ORG = ('@type' => 'Organization', '@id' => "$SITE/#organization", name => $NAME, url => "$SITE/",
           slogan => 'Problemen? Slopgelost.',
           description => 'Satirisch webbureau dat websites bouwt en problemen in websites oplost.',
           logo => { '@type' => 'ImageObject', url => "$SITE/assets/icons/icon-512.png", width => 512, height => 512 },
           sameAs => [$GITHUB]);
my %WEBSITE = ('@type' => 'WebSite', '@id' => "$SITE/#website", name => $NAME, url => "$SITE/",
               description => $TAGLINE, inLanguage => 'nl-NL', publisher => { '@id' => "$SITE/#organization" });

# Everything that goes in <head> for search engines and link previews.
sub seo {
  my (%o) = @_;
  my $url   = url_for($o{path});
  my $title = plain($o{title});
  my $share = plain($o{share} // $o{title});
  my $desc  = plain($o{desc});
  my $image = og_image($o{name});
  my $alt   = "slopgelost: $share";
  my @head;
  if ($o{noindex}) {
    push @head, '<meta name="robots" content="noindex">';
  } else {
    push @head, qq{<link rel="canonical" href="$url">},
                '<meta name="robots" content="index, follow, max-image-preview:large">';
    push @sitemap, $o{path};
  }
  my @og = (['og:site_name', $NAME], ['og:locale', $LOCALE], ['og:type', 'website'],
            ['og:title', $share], ['og:description', $desc], ($o{noindex} ? () : ['og:url', $url]),
            ['og:image', $image], ['og:image:width', 1200], ['og:image:height', 630], ['og:image:alt', $alt]);
  push @head, map { qq{<meta property="$_->[0]" content="} . esc($_->[1]) . '">' } @og;
  push @head, map { qq{<meta name="$_->[0]" content="} . esc($_->[1]) . '">' }
    ['twitter:card', 'summary_large_image'], ['twitter:title', $share], ['twitter:description', $desc],
    ['twitter:image', $image], ['twitter:image:alt', $alt];
  return join "\n", @head if $o{noindex};

  my %webpage = ('@type' => 'WebPage', '@id' => "$url#webpage", url => $url, name => $title,
                 description => $desc, inLanguage => 'nl-NL', isPartOf => { '@id' => "$SITE/#website" },
                 primaryImageOfPage => { '@type' => 'ImageObject', url => $image, width => 1200, height => 630 });
  $webpage{about} = { '@id' => "$SITE/#organization" } if $o{path} eq 'index.html';
  my @graph = (\%ORG, \%WEBSITE, \%webpage);
  if ($o{crumbs}) {
    my $i = 0;
    push @graph, { '@type' => 'BreadcrumbList', '@id' => "$url#breadcrumb",
      itemListElement => [ map { { '@type' => 'ListItem', position => ++$i, name => $_->[0], item => url_for($_->[1]) } } @{$o{crumbs}} ] };
    $webpage{breadcrumb} = { '@id' => "$url#breadcrumb" };
  }
  my $ld = $json->encode({ '@context' => 'https://schema.org', '@graph' => \@graph }) =~ s{</}{<\\/}gr;
  push @head, qq{<script type="application/ld+json">\n$ld</script>};
  return join "\n", @head;
}

# ---------- clean ----------
remove_tree($OUT);
make_path("$OUT/assets");

# ---------- assets ----------
find({ no_chdir => 1, wanted => sub {
  return unless -f;
  my $to = $OUT . '/assets' . substr($_, length("$SRC/assets"));
  make_path(dirname($to)); copy($_, $to) or die "copy $_: $!\n";
} }, "$SRC/assets");
copy("$SRC/favicon.ico", "$OUT/favicon.ico") or die "copy favicon.ico: $!\n";

sub bundle {
  my ($dir, $ext) = @_;
  my @files = sort glob "$dir/*.$ext" or die "No .$ext files in $dir\n";
  return join "\n", map { my $n = s#.*/##r; "/* ===== $n ===== */\n" . (slurp($_) =~ s/\s*\z/\n/r) } @files;
}
spew("$OUT/assets/site.css", "/* Built from src/styles/ by tools/build.pl. Do not edit. */\n\n" . bundle("$SRC/styles", 'css'));
spew("$OUT/assets/site.js",  "/* Built from src/scripts/ by tools/build.pl. Do not edit. */\n\n" . bundle("$SRC/scripts", 'js'));

# ---------- pages ----------
my $layout = slurp("$TPL/layout.html");
my @redirects = (['/index', '/'], ['/index.html', '/']);   # old .html URLs -> clean URLs
my %ground_of;

for my $file (sort glob "$SRC/pages/*.html") {
  my ($name) = $file =~ m#/([\w-]+)\.html$#;
  my $where = "pages/$name";
  my ($m, $body) = meta(slurp($file));
  for (qw(TITLE DESC PAGE GROUND INK CATNO CUR)) { die "$where: missing $_ meta\n" unless defined $m->{$_} }
  die "$where: CUR must be one of @TRACKS or none\n" unless grep { $_ eq $m->{CUR} } @TRACKS, 'none';
  die "$where: INK must be light or dark\n" unless $m->{INK} =~ /^(?:light|dark)$/;
  my ($cover, $content) = split /^<!--MAIN-->\n/m, $body, 2;
  die "$where: no <!--MAIN--> line between the cover and <main>\n" unless defined $content;
  s/\A\n+|\n+\z//g for $cover, $content;
  $ground_of{$m->{PAGE}} = $m->{GROUND};

  my $path = "$name.html";
  my %o = (path => $path, name => $name, title => $m->{TITLE}, share => $m->{SHARE}, desc => $m->{DESC},
           noindex => $m->{NOINDEX});
  $o{crumbs} = [['Home', 'index.html'], [$m->{CRUMB} // plain($m->{TITLE}), $path]] unless $name eq 'index';
  my %v = (TITLE => $m->{TITLE}, DESC => esc($m->{DESC}), SEO => seo(%o), PAGE => $m->{PAGE},
           GROUND => $m->{GROUND}, CATNO => $m->{CATNO}, COVER => $cover, CONTENT => $content,
           MARK => $m->{INK} eq 'light' ? 'watermark-light.svg' : 'watermark.svg');
  $v{"CUR_$_"} = $m->{CUR} eq $_ ? ' aria-current="page"' : '' for @TRACKS;
  spew("$OUT/$path", links(render($layout, \%v, $where)));
  push @redirects, ["/$path", clean_path($path)] unless $m->{NOINDEX} || $name eq 'index';
}

# ---------- sitemap, robots, manifest ----------
spew("$OUT/sitemap.xml", join '', qq{<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n},
  (map { "  <url><loc>" . url_for($_) . "</loc></url>\n" } sort { clean_path($a) cmp clean_path($b) } @sitemap),
  "</urlset>\n");

spew("$OUT/robots.txt", <<"TXT");
# Alle crawlers welkom. Wij lezen ook alles.
User-agent: *
Allow: /

Sitemap: $SITE/sitemap.xml
TXT

spew("$OUT/site.webmanifest", $json->encode({
  name => $NAME, short_name => $NAME, description => $TAGLINE, lang => 'nl', start_url => '/', display => 'browser',
  background_color => $ground_of{home}, theme_color => $ground_of{home},
  icons => [ map { { src => "/assets/icons/icon-$_.png", sizes => "${_}x$_", type => 'image/png' } } 192, 512 ],
}));

# ---------- fingerprint assets ----------
# Every file in dist/assets/ gets a content hash in its name (site.css -> site.3f9a1c2b7e.css)
# and every reference to it is rewritten, so a changed file always gets a new URL and
# browsers and CDNs can cache assets forever. Root files (pages, sitemap, robots,
# manifest, favicon.ico) keep stable names. Leaves are hashed first, then CSS/JS after
# their references to leaves (fonts in CSS) are rewritten, so the hash covers the final
# contents.
my %fp;   # "assets/fonts/x.woff2" -> "assets/fonts/x.<hash>.woff2"
sub rewrite_refs {
  my ($text, $base) = @_;   # $base: the path prefix the text's references are relative to
  my %map = map { my ($k, $v) = ($_, $fp{$_}); s/^\Q$base\E// for $k, $v; ($k => $v) } grep { /^\Q$base\E/ } keys %fp;
  return $text unless %map;
  my $alt = join '|', map { quotemeta } sort { length $b <=> length $a } keys %map;
  $text =~ s{(?<![\w.-])($alt)(?![\w.-])}{$map{$1}}g;
  return $text;
}
sub fingerprint {
  my $rel = shift;
  my $data = do { local $/; open my $f, '<:raw', "$OUT/$rel" or die "$rel: $!\n"; <$f> };
  my $hash = substr(Digest::SHA::sha256_hex($data), 0, 10);
  (my $new = $rel) =~ s{(\.[^./]+)$}{.$hash$1} or die "$rel: no file extension\n";
  rename "$OUT/$rel", "$OUT/$new" or die "rename $rel: $!\n";
  $fp{$rel} = $new;
}
{
  my @assets;
  find({ no_chdir => 1, wanted => sub { push @assets, substr($_, length($OUT) + 1) if -f } }, "$OUT/assets");
  my @code = grep { /\.(?:css|js)$/ } @assets;
  fingerprint($_) for sort grep { !/\.(?:css|js)$/ } @assets;
  for my $rel (sort @code) {
    spew("$OUT/$rel", rewrite_refs(slurp("$OUT/$rel"), dirname($rel) . '/'));
    fingerprint($rel);
  }
  find({ no_chdir => 1, wanted => sub {
    return unless -f && /\.(?:html|xml|webmanifest)$/;
    spew($_, rewrite_refs(slurp($_), ''));
  } }, $OUT);
}

# ---------- host config: Cloudflare Pages (and Netlify) ----------
my $CSP = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; "
        . "font-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'self'";
spew("$OUT/_headers", <<"TXT");
# Headers for hosts that read a _headers file (Cloudflare Pages, Netlify).
# HTML gets "max-age=0, must-revalidate" from the host: always fresh.
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Content-Security-Policy: $CSP

# Asset names carry a content hash, so they never change in place.
/assets/*
  Cache-Control: public, max-age=31536000, immutable
TXT

spew("$OUT/_redirects", join '', "# Redirects for hosts that read a _redirects file (Cloudflare Pages, Netlify).\n",
  "# /index goes home; old .html URLs go to their clean URLs. Other hosts get the\n",
  "# same result from the fallback in src/scripts/05-clean-urls.js.\n",
  map { "$_->[0] $_->[1] 301\n" } @redirects);

# ---------- checks ----------
# The joke is that the agency never says how it works: none of these words may appear
# in visible text, alt text, titles or descriptions.
my $FORBIDDEN = qr/\b(?:AI|A\.I\.|LLMs?|GPT|ChatGPT)\b|\b(?i:prompts?|prompten|gegenereerd|genereren|generatieve?|kunstmatige intelligentie|artificial intelligence|machine learning|taalmodel(?:len)?|chatbots?)\b/;
my (@err, @warn, $n, %title_of, %desc_of);
find({ no_chdir => 1, wanted => sub {
  return unless /\.html$/;
  my $file = $_; my $rel = substr($file, length($OUT) + 1); $n++;
  my $html = slurp($file);

  # SEO basics
  my $h1 = () = $html =~ /<h1\b/g;
  push @err, "$rel: has $h1 <h1> elements; use exactly one" unless $h1 == 1;
  push @err, "$rel: <img> without alt: $1" while $html =~ /(<img\b(?![^>]*\balt=)[^>]*>)/g;
  unless ($html =~ /<meta name="robots" content="noindex">/) {
    my ($t) = $html =~ m{<title>(.*?)</title>}; my ($d) = $html =~ m{<meta name="description" content="([^"]*)">};
    $t = plain($t); $d = plain($d);
    push @err, "$rel: same <title> as $title_of{$t}" if $title_of{$t}; $title_of{$t} //= $rel;
    push @err, "$rel: same description as $desc_of{$d}" if $desc_of{$d}; $desc_of{$d} //= $rel;
    push @warn, "$rel: title is " . length($t) . " characters; search results show about 60" if length $t > 65;
    push @warn, "$rel: description is " . length($d) . " characters; aim for 70-160" if length $d > 165 || length $d < 70;
    push @err, "$rel: no canonical link" unless $html =~ /<link rel="canonical"/;
  }
  # Links: internal URLs are root-absolute and clean; /cases needs dist/cases.html.
  my $exists = sub { my $p = shift; $p eq '/' ? -e "$OUT/index.html" : (-f "$OUT$p" || -f "$OUT$p.html") };
  while ($html =~ m{"\Q$SITE\E(/[^"#?]*)"}g) {
    push @err, "$rel: absolute URL to missing page or file $1" unless $exists->($1);
  }
  while ($html =~ m{\b(?:href|src)="([^"#?]*)[^"]*"}g) {
    my $url = $1;
    next if $url eq '' || $url =~ m{^[a-z][a-z0-9+.-]*:}i;
    push @err, "$rel: internal link $url should be root-absolute" unless $url =~ m{^/};
    push @err, "$rel: link $url still ends in .html" if $url =~ /\.html$/;
    push @err, "$rel: broken link $url" unless $exists->($url);
  }
  # Forms are fake: nothing is ever sent anywhere.
  push @err, "$rel: <form> with an action; forms must not send anything" if $html =~ /<form\b[^>]*\baction=/;
  # Content rule: never say how the work gets done.
  my $text = $html =~ s{<script\b.*?</script>|<style\b.*?</style>}{}gsr;
  my $words = join ' ', plain($text), map { plain($_) } $html =~ /\b(?:alt|content|title|aria-label)="([^"]*)"/g;
  push @err, "$rel: says '$1'; the agency never says how it works" while $words =~ /($FORBIDDEN)/g;
  push @err, "$rel: unrendered $1" while $html =~ /(\{\{[^}]*\}\})/g;
} }, $OUT);

print join("\n", 'Warnings:', map { "  $_" } @warn), "\n" if @warn;
die join("\n", 'Build checks failed:', map { "  $_" } @err) . "\n" if @err;
printf "Built %d pages into dist/. Checks passed.\n", $n;
