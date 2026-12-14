"""Check first-day controls and callbacks with no equipment or funds granted by the test."""
from qa import *
setup(False)
start('film',900,550)
tap('start');tap('briefSkip');tap('brief',.4)
clean(0)
tap('turnLeft',.75)
drag(gethit('piece13'),pixel(514,376))
draw(.81);draw(.31)
check('test.snap.ok && test.spindle().stock>=2')
tap('seal',3);state('work')
bank=ev('test.st.cash')
tap('spindle');tap('gear2');tap('dismiss',.28)
check('test.feedback().winder && test.spindle().slots[2]===1')
assert ev('test.st.cash')==bank
# The unit on the bench is the only visible entrance to the equipment panel.
assert len([a for a in ev('test.snap.hits') if a[0]=='spindle'])==1
tap('spindle');state('work','spindle')
tap('snap');check('!test.spindle().auto');tap('snap');tap('dismiss')
clean(1);tap('turnRight',.95);tap('visitor');tap('dismiss')
tap('piece6',.11);draw(.114)
angle=ev('test.feedback().rotation')
draw(.12);draw(.15);draw(.19);draw(.35)
assert ev('test.feedback().rotation')!=angle
check('test.c.placed.some(p=>p.id===6&&p.reel&&p.landed)')
tap('turnRight',.88)
point_start=gethit('piece2');point_end=pixel(939,367)
page.mouse.move(*point_start);page.mouse.down();page.mouse.move(*point_end,steps=6)
draw(.79);check('test.feedback().shadow')
page.mouse.up();draw(.44);draw(.36)
check('test.c.placed.some(p=>p.id===2&&!p.reel&&p.x>0&&p.landed)&&test.snap.ok')
shot('reel_ready')
tap('seal',3.2);state('report');tap('home');draw(2.4)
check("test.feedback().greeting.includes('咳払い')")
shot('callback')
assert not errors,errors
print('Purchased using the first two gears, wound tape, dragged clock, saw the reply.')
b.close()
