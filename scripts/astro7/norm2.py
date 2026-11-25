# Normalise un HTML pour diff : noms hachés, corps des scripts (hors JSON-LD), uid des îlots, blancs entre balises.
import sys,re
s=open(sys.argv[1]).read()
s=re.sub(r'/_astro/([A-Za-z0-9_-]+)\.[A-Za-z0-9_-]{8}\.(js|css)',r'/_astro/\1.HASH.\2',s)
s=re.sub(r'(<script(?![^>]*ld\+json)[^>]*>).*?</script>',r'\1SCRIPT</script>',s,flags=re.S)
s=re.sub(r' uid="[^"]*"',' uid="X"',s)
s=re.sub(r'>\s+<','><',s)
print(s.replace('>','>\n'))
