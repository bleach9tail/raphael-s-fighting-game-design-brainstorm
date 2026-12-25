# python3 -I zip.py public|owner : packs the finished Windows app with its readme, then checks the pack
import zipfile,os,sys
own=sys.argv[1]=='owner';here=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/out'
src=f"{here}/{'owner' if own else 'public'}/Elemental Fists-win32-x64";top='Elemental Fists PRIVATE' if own else 'Elemental Fists';out=f"{here}/ElementalFists-{'PRIVATE' if own else 'test'}.zip"
read=f"""ELEMENTAL FISTS - {'PRIVATE version, only for you' if own else 'test version for your PC'}
{'''
This one has your dark element and your dark falcon inside.
Do not give this zip to anyone else.
''' if own else ''}
START
1. Right-click the zip file and choose "Extract All". Do not play from inside the zip.
2. Open the folder "{top}" and double-click ElementalFists.exe
3. Windows may say "Windows protected your PC". It says that because this test app is not signed yet.
   Click "More info", then "Run anyway".

ALREADY HAVE AN OLDER TEST VERSION?
Close the game, delete the old "Elemental Fists" folder and use this one. Your saved game is kept in another place, so it stays.

BRING YOUR GAME FROM THE BROWSER OR IPAD
1. There: open the game, menu, Settings, "Move your game to another device", "Copy my save code". Send the code to yourself.
2. Here: on the first screen choose "Bring my old game", paste the code, "Load my old game", then "Yes, load it".

NO SOUND?
In the game: Settings, Sound. Choose your TV or speakers and press the test button.

NOT SMOOTH?
In the game: Settings, Graphics. The line below it says how many pictures a second you get. If it says 30, your TV is set to 30:
Windows Settings, System, Display, Advanced display, choose 60 Hz.

BIG TV
Plug in the HDMI cable, then press the Windows key + P and choose "Duplicate" or "Second screen only".
F11 turns full screen on and off. In the game: Settings, Screen, "Big text for the TV".

PS5 CONTROLLER
Cable: plug it in with a USB-C cable.
No cable: hold the PS button and the Create button until the light blinks fast,
then on the PC open Settings, Bluetooth, Add device.
The game shows a picture with all the buttons the first time. You find it again under Settings.
"""
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    z.writestr(top+'/READ ME FIRST.txt',read.replace('\n','\r\n'))
    for d,_,fs in os.walk(src):
        for f in fs:p=os.path.join(d,f);z.write(p,top+'/'+os.path.relpath(p,src))
z=zipfile.ZipFile(out);bad=z.testzip();names=z.namelist();priv=[n for n in names if n.endswith('/dark.js') or 'falcon' in n.lower() or 'secret' in n.lower()]
g=[n for n in names if n.endswith('/game/game.js')]
same=z.read(g[0])==open(here+'/../../elemental-fists/game.js','rb').read() if g else None
print(out,round(os.path.getsize(out)/1e6),'MB',len(names),'files, damaged:',bad,'| private files:',len(priv),'| game.js is the newest:',same)
if not own and priv:os.remove(out);sys.exit('PRIVATE FILES IN THE PUBLIC PACK, deleted it')
