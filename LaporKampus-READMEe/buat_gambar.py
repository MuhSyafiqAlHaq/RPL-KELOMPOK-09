# Jalankan: python buat_gambar.py   (butuh: pip install pillow)
# Ganti foto: simpan foto1.jpg ... foto4.jpg di folder "foto", lalu jalankan lagi.
import os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps

ANGGOTA = [
 ("Muhammad Akbar","240504103","@akbar-kaizo",(34,211,238),(30,27,40),"kacamata"),
 ("Muhammad Syafiq Al Haq","240504107","@MuhSyafiqAlHaq",(167,139,250),(70,42,30),"headset"),
 ("Riski Ananda","240504116","@username3",(244,114,182),(25,35,70),"topi"),
 ("M. Qadafi Sahputra","250504141","@username4",(251,191,36),(120,45,30),"headset"),
]
BG, PUTIH, CYAN, UNGU = (10,13,34), (240,246,255), (34,211,238), (168,85,247)

def font(s):
    for p in ["/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "C:/Windows/Fonts/arialbd.ttf"]:
        if os.path.exists(p): return ImageFont.truetype(p, s)
    return ImageFont.load_default(s)

def teks(d, xy, t, s, warna=PUTIH, maks=None, anchor="mm"):
    while maks and s > 10 and d.textlength(t, font=font(s)) > maks: s -= 2
    d.text(xy, t, font=font(s), fill=warna, anchor=anchor)

def latar(w, h):
    im = Image.new("RGB", (w,h), BG)
    g = Image.new("RGB", (w,h), BG); d = ImageDraw.Draw(g)
    d.ellipse((-w*.2,-h*.6,w*.4,h*.9), fill=(75,30,125))
    d.ellipse((w*.6,h*.1,w*1.2,h*1.6), fill=(10,80,125))
    im = Image.blend(im, g.filter(ImageFilter.GaussianBlur(min(w,h)*.18)), .85)
    d = ImageDraw.Draw(im); random.seed(9)
    for x in range(0,w,48): d.line((x,0,x,h), fill=(28,34,70))
    for y in range(0,h,48): d.line((0,y,w,y), fill=(28,34,70))
    for _ in range(w//12):
        x,y = random.randrange(w), random.randrange(h)
        d.ellipse((x,y,x+3,y+3), fill=(110,140,200))
    return im

def neon(im, box, r, warna, tebal=4):
    g = Image.new("RGBA", im.size, (0,0,0,0))
    ImageDraw.Draw(g).rounded_rectangle(box, r, outline=warna+(255,), width=tebal*3)
    g = g.filter(ImageFilter.GaussianBlur(12))
    im.paste(g, (0,0), g)
    ImageDraw.Draw(im).rounded_rectangle(box, r, outline=warna, width=tebal)

def banner():
    im = latar(1600,520); neon(im,(30,30,1570,490),36,UNGU); d = ImageDraw.Draw(im)
    # gedung kampus
    d.polygon([(105,215),(260,125),(415,215)], outline=CYAN, width=7)
    d.rectangle((125,215,395,385), outline=CYAN, width=6)
    for x in (155,215,275,335):
        d.rounded_rectangle((x,245,x+30,355), 6, fill=(30,64,120), outline=CYAN, width=3)
    d.rectangle((95,385,425,405), fill=CYAN)
    # tanda peringatan + kunci status
    d.polygon([(1340,130),(1475,365),(1205,365)], outline=(251,191,36), width=9)
    d.rounded_rectangle((1330,210,1350,295), 9, fill=(251,191,36))
    d.ellipse((1329,315,1351,337), fill=(251,191,36))
    d.ellipse((1425,325,1515,415), fill=(16,185,129))
    d.line((1447,370,1465,388,1495,352), fill=PUTIH, width=10, joint="curve")
    teks(d,(800,195),"LaporKampus",126,maks=700)
    teks(d,(800,310),"Sistem Informasi Pengaduan Fasilitas Kampus",38,CYAN,760)
    d.line((520,362,1080,362), fill=UNGU, width=4)
    teks(d,(800,415),"Lapor cepat, kampus hebat",32,(196,181,253))
    im.save("assets/banner.jpg", quality=92)

def header(nama, judul):
    im = latar(1200,170); neon(im,(110,30,1090,140),24,CYAN); d = ImageDraw.Draw(im)
    for i in range(3):
        for x,w in ((25+i*24,UNGU),(1115+i*24,CYAN)):
            d.polygon([(x+16,55),(x+30,55),(x+14,115),(x,115)], fill=w)
    teks(d,(600,85),judul,58,maks=900)
    im.save(f"assets/{nama}.jpg", quality=92)

def avatar(warna, rambut, gaya):
    im = Image.new("RGB",(360,360), tuple(c//3 for c in warna)); d = ImageDraw.Draw(im)
    kulit = (244,194,158)
    d.ellipse((30,30,330,330), fill=tuple(c//2 for c in warna))
    d.rounded_rectangle((75,265,285,420), 70, fill=warna)
    d.rectangle((152,230,208,285), fill=(222,170,136))
    d.ellipse((82,55,278,240), fill=rambut)
    d.ellipse((98,90,262,262), fill=kulit)
    d.chord((90,58,270,195), 180, 360, fill=rambut)
    for x in (100,140,180,220): d.polygon([(x,115),(x+48,115),(x+12,148)], fill=rambut)
    for x in (145,215):
        d.ellipse((x-11,160,x+11,188), fill=(30,25,40)); d.ellipse((x-3,164,x+5,172), fill=PUTIH)
        d.ellipse((x-20,196,x+20,208), fill=(240,160,150))
    d.arc((158,195,202,230), 20,160, fill=(140,60,60), width=6)
    if gaya=="kacamata":
        for x in (145,215): d.rounded_rectangle((x-29,152,x+29,196), 14, outline=(20,20,30), width=6)
        d.line((174,170,186,170), fill=(20,20,30), width=6)
    if gaya=="headset":
        d.arc((80,45,280,265), 180,360, fill=PUTIH, width=14)
        for x in (68,258): d.rounded_rectangle((x,140,x+34,215), 16, fill=warna, outline=PUTIH, width=5)
    if gaya=="topi":
        d.chord((92,45,268,185), 180,360, fill=warna)
        d.rounded_rectangle((90,108,305,130), 11, fill=PUTIH)
    return im

def kartu(i, nama, nim, user, warna, rambut, gaya):
    im = latar(440,640); neon(im,(20,20,420,620),30,warna); d = ImageDraw.Draw(im)
    foto = f"foto/foto{i}.jpg"
    a = (ImageOps.fit(ImageOps.exif_transpose(Image.open(foto)).convert("RGB"),(360,360))
         if os.path.exists(foto) else avatar(warna,rambut,gaya))
    m = Image.new("L",(360,360),0); ImageDraw.Draw(m).rounded_rectangle((0,0,359,359),24,fill=255)
    im.paste(a,(40,40),m)
    k = nama.split()
    baris = [nama] if len(nama)<=16 else [" ".join(k[:2])," ".join(k[2:]) or k[-1]]
    if len(k)==2: baris=[nama]
    for n,b in enumerate(baris): teks(d,(220,450-(len(baris)-1)*19+n*38),b,34,maks=370)
    teks(d,(220,515),nim,28,warna)
    teks(d,(220,553),user,22,(170,180,215),360)
    d.rounded_rectangle((135,576,305,610),17,fill=warna)
    teks(d,(220,593),f"Anggota {i}",20,BG)
    im.save(f"assets/anggota{i}.jpg", quality=92)

banner()
header("header-proyek","Tentang Proyek"); header("header-fitur","Fitur Utama")
header("header-alur","Alur Pengaduan"); header("header-folder","Navigasi Proyek")
header("header-tim","Kenalan Dengan Tim")
for i,a in enumerate(ANGGOTA,1): kartu(i,*a)
