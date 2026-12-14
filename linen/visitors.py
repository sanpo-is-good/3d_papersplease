from look import *
start('film',1152,704)
def draw(dt=.05):ev('t=>{test.advanceTime(t);test.draw(t)}',dt)
def tap(k,delay=.05):
 pos=next((a[1:] for a in ev('test.snap.hits') if a[0]==k),None)
 assert pos,[k,ev('test.snap.hits')]
 page.mouse.click(*pos);draw(delay)
tap('start');tap('briefSkip');tap('brief')
ev('test.pickTowel();test.scrub([-375,-4],[375,-4]);test.finishTowel();test.useTint(0);test.timeStep(.6);test.applyMakeup([-281,-33],[-281,11]);test.timeStep(.24);test.useTint(2);test.applyMakeup([-269,-12.6]);test.timeStep(.31);test.place(13);test.timeStep(.4)')
draw(.8);tap('seal',3.02);tap('ticket');shot('tkt2')
tap('tvloc',1.1);shot('crt');tap('visitor');shot('visitor')
tap('dismiss');tap('return',.97)
ev('test.pickTowel();test.scrub([-370,-4],[370,-4]);test.finishTowel();test.useTint(0);test.timeStep(.61);test.useTint(1);test.applyMakeup([-281,-33],[-281,11]);test.timeStep(.23);test.useTint(3);test.applyMakeup([-269,-12.6]);test.timeStep(.38)')
draw(.9);tap('seal',3.1);shot('met')
before=ev('test.game().remaining')
tap('call')
assert before-ev('test.game().remaining')==3
print('family line, CRT, reduced cost ok')
ev('test.game().trace=true;test.setDay(5);test.beginShift()')
draw(.57);tap('ticket');shot('stamp')
ev('test.go("");test.aim(Math.PI);test.game().infra=2')
draw();shot('blackout')
print('painted',ev('test.getState()'))
b.close()
