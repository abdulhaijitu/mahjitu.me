# mahjitu.me → Hostinger VPS (HestiaCP)

`VPS_IP` = আপনার VPS-এর IP, `HUSER` = Hestia user (root/admin না হলেই ভালো)।

## ১. Hestia-তে ডোমেইন যোগ
Web → Add Web Domain → `mahjitu.me`
- Alias: `www.mahjitu.me`
- **DNS support: বন্ধ**, **Mail support: বন্ধ** (DNS ও ইমেইল Cloudflare-এ থাকবে)

## ২. ফাইল আপলোড
PowerShell থেকে:

```powershell
scp C:\Coding\mahjitu.me\deploy\mahjitu.me.zip root@VPS_IP:/tmp/
```

VPS-এ (SSH):

```bash
cd /home/HUSER/web/mahjitu.me/public_html
rm -f index.html
unzip -o /tmp/mahjitu.me.zip
chown -R HUSER:HUSER .
find . -type d -exec chmod 755 {} +
find . -type f -exec chmod 644 {} +
```

`public_html` ফোল্ডারের নিজের owner/permission Hestia যেমন রেখেছে তেমন না থাকলে ঠিক করুন:

```bash
chown HUSER:www-data . && chmod 751 .
```

(SSH না চাইলে Hestia File Manager দিয়ে zip আপলোড করে extract করলেও হবে।)

## ৩. SSL — Cloudflare Origin Certificate
1. Cloudflare → mahjitu.me → SSL/TLS → Origin Server → Create Certificate (`mahjitu.me`, `*.mahjitu.me`)
2. Hestia → Web → mahjitu.me → Edit → Enable SSL → Certificate ও Private Key বক্সে পেস্ট করুন
3. "Enable automatic HTTPS redirection" চালু করে Save

Private key কাউকে পাঠাবেন না, প্রজেক্ট ফোল্ডারেও রাখবেন না।

## ৪. DNS বদলানোর আগে টেস্ট (PowerShell)
Origin certificate ব্রাউজার/ curl বিশ্বাস করে না, তাই `-k` দরকার।

```powershell
curl.exe -k -I --resolve mahjitu.me:443:VPS_IP https://mahjitu.me/about
```

`200` আসতে হবে। `/`, `/services`, `/contact`, `/assets/site.css`, আর একটা ভুল URL (404) ও দেখুন।

`/about` এ 404 এলে সার্ভার সম্ভবত nginx-only (Apache নেই), তখন `.htaccess` কাজ করবে না। VPS-এ:

```bash
D=/home/HUSER/conf/web/mahjitu.me
echo 'if (!-e $request_filename) { rewrite ^/(.+?)/?$ /$1.html last; }' > $D/nginx.conf_clean
cp $D/nginx.conf_clean $D/nginx.ssl.conf_clean
nginx -t && systemctl reload nginx
```

## ৫. Cloudflare-এ ট্রাফিক সরানো
1. আগে পুরোনো hosting (Workers & Pages → প্রজেক্ট → Custom domains) থেকে `mahjitu.me` ও `www` সরান
2. DNS → Records:
   - `A` · `@` · `VPS_IP` · Proxied
   - `CNAME` · `www` · `mahjitu.me` · Proxied
   - VPS-এ IPv6 কনফিগার না থাকলে `@`-এর কোনো পুরোনো `AAAA` রাখবেন না
3. **MX এবং TXT রেকর্ড ছোঁবেন না** (Cloudflare Email Routing)
4. SSL/TLS mode: **Full (strict)**। এটা পুরো zone-এ লাগে, অন্য subdomain থাকলে সেগুলোতেও valid certificate লাগবে
5. Caching → Purge Everything

পুরোনো Pages প্রজেক্ট কয়েক দিন ডিলিট করবেন না। সমস্যা হলে custom domain আবার যোগ করলেই আগের সাইট ফিরবে।

## পরে আপডেট করলে
নতুন zip বানিয়ে ধাপ ২ আবার চালান। CSS/JS বদলালে `?v=` নম্বরও বদলাতে হবে।
