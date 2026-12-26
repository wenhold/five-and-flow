/* Exercise library.
   x(id, name, slot, level, flags, poseA, poseB, steps, easier)
   flags: s one side at a time · h hold · j jump · d dumbbells · k kettlebell · c chair or sofa
          w loads wrists · n deep knee bend · b loads lower back · L one of the original favourites · F front view
          W wall behind · V wall in front · C box under hands · B box under feet
   Poses are "torso;armA;armB;legA;legB@anchor". Angles are compass degrees (0 up, 90 right, 180 down).
   Each limb is "upper,lower". An empty limb copies the first one. See figures.js. */
const EX = {};
const x = (id, name, slot, level, flags, a, b, steps, easier = '') =>
  EX[id] = { id, name, slot, level, flags, a, b, steps: steps.split('|'), easier, has: f => flags.includes(f) };

/* Reused poses */
const STAND = '0;178,176;182,184;178,180;182,180@f', FSTAND = '0;170,175;190,185;172,178;188,182@b';
const PLANK = '69;180,180;;249,249;@h', KPLANK = '56;180,180;;236,300;@h', EPLANK = '80;180,90;;260,260;@h';
const QUAD = '76;180,180;;180,270;@h', BEAR = '86;180,180;;160,245;@h', DOG = '130;130,130;;214,214;@h';
const LIE = '270;90,90;;90,90;@b', LIEBENT = '270;90,90;;40,140;@f', PRONE = '90;90,90;;270,270;@b';
const BRIDGE = '232;90,90;;80,186;@f', DEADBUG = '270;0,0;;0,90;@b', TALLKNEE = '0;178,176;;180,270;@k';
const RPLANK = '292;180,180;;112,112;@h', TABLE = '284;180,180;;90,180;@h', LUNGE = '4;178,176;;94,182;190,262@f';
const HINGE = '65;180,180;;150,190;@f', CHILD = '96;93,93;;106,270;@k', SEAT = '0;150,120;;90,90;@b';

/* ---------- Legs: squats ---------- */
x('sumo','Sumo Squat','squat',1,'LFn','0;170,175;190,185;160,172;200,188@b','0;140,240;220,120;112,178;248,182@b','Stand wide with toes turned out.|Bend the knees over the toes and lower until thighs are near level.|Push the floor away to stand tall.','Go only halfway down.');
x('tempo','Slow Squats','squat',1,'n',STAND,'28;95,95;;104,200;@f','Feet hip-width, weight through the whole foot.|Take 3 seconds to lower.|Stand up in 1 second and squeeze your glutes.','Sit back to a chair and stand again.');
x('wallsit','Wall Sit','squat',1,'LhnW','0;150,60;;92,180;@b','0;150,60;;92,180;@b','Back flat on the wall, feet a step forward.|Slide down until your knees are close to 90 degrees.|Breathe steadily and keep your heels down.','Sit higher on the wall.');
x('sidewalk','Side Squat Walk','squat',1,'LFn','0;140,240;220,120;135,185;225,175@b','0;140,240;220,120;110,175;215,175@b','Sit into a half squat.|Step sideways for 3 steps, then come back.|Stay low and keep tension between steps.','Stand a little taller.');
x('goblet','Kettlebell Goblet Squat','squat',2,'kn','0;160,30;;178,180;182,180@f','18;160,30;;104,200;@f','Hold the kettlebell by its horns against your chest.|Lower for 3 seconds with elbows inside the knees.|Drive up without letting the bell drift forward.','Use one 3 kg dumbbell.');
x('sumopulse','Sumo Squat Pulses','squat',2,'LFn','0;140,240;220,120;118,178;242,182@b','0;140,240;220,120;104,176;256,184@b','Drop into a sumo squat.|Pulse a few centimetres up and down.|Keep your chest up and knees pressed out.','Come up to stand every 5 pulses.');
x('kneelsquat','Kneel to Squat','squat',2,'Ln','8;95,95;;96,184;190,266@f','28;95,95;;104,200;@f','Start in a low squat.|Step one knee down, then the other.|Step back up to the squat without standing.','Stand up fully between reps.');
x('wallext','Wall Sit Extensions','squat',2,'LnW','0;150,60;;92,180;@b','0;150,60;;92,100;92,180@b','Hold a wall sit.|Straighten one knee without shifting your hips.|Lower and swap legs.','Slide higher up the wall.');
x('slwall','Single-Leg Wall Sit','squat',3,'LshnW','0;150,60;;92,100;92,180@b','0;150,60;;92,95;92,180@b','Set a wall sit with feet close together.|Lift one foot and hold it out.|Keep both hips level.','Rest the lifted heel lightly on the floor.');
x('pistol','Partial Pistol Squats','squat',3,'Lsn','0;95,95;;165,160;182,180@g','24;92,92;;95,95;108,200@g','Stand on one leg with the other reaching forward.|Lower a third to halfway with control.|Press through the whole foot to stand.','Tap down to a chair.');
x('gobletpause','Goblet Squat With Pause','squat',3,'kn','0;160,30;;178,180;182,180@f','18;160,30;;108,204;@f','Hold the kettlebell at your chest.|Lower and pause for 3 seconds at the bottom.|Stand up strongly.','Shorten the pause to 1 second.');
x('shrimp','Shrimp Squat','squat',3,'Lsn','0;150,60;;185,265;182,180@g','22;110,70;;196,270;112,204@g','Stand on one leg with the other foot behind you.|Lower the back knee towards the mat.|Push through the front foot to stand.','Rest the back toes on the floor.');

/* ---------- Legs: lunges ---------- */
x('ohlunge','Overhead Reverse Lunges','lunge',1,'Ln','0;10,5;;178,180;182,180@f','4;5,2;;94,182;190,262@f','Reach both arms overhead.|Step one foot back and lower the knee towards the mat.|Push off the front heel to stand, then swap legs.','Keep hands on your hips.');
x('split','Split Squats','lunge',1,'sn','2;178,176;;160,175;200,215@f',LUNGE,'Take a long stance and stay there.|Lower straight down for 2 seconds.|Press up through the front heel.','Hold a wall or chair for balance.');
x('latreach','Lateral Reach Lunge','lunge',1,'LsF',FSTAND,'25;140,150;200,190;118,190;222,222@b','Step wide to one side.|Sit your hip back and reach across to that foot.|Push off to return to the middle.','Take a smaller step.');
x('curtsy','Alternating Curtsy Lunges','lunge',2,'LnF',FSTAND,'4;140,240;220,120;150,190;165,250@b','Step one foot diagonally behind the other.|Lower with hips facing forward.|Return and swap sides.','Make the back step shorter.');
x('pulselunge','Alternating Pulse Lunges','lunge',2,'Ln','4;150,50;;110,186;190,248@f','4;150,50;;94,182;190,262@f','Step back into a lunge.|Do two small pulses at the bottom.|Stand and swap legs.','Pulse once instead of twice.');
x('five','5 O\'Clock Lunges','lunge',2,'LsnF',FSTAND,'14;140,240;220,120;112,186;212,226@b','Picture standing on a clock face.|Step back and out towards 5 o\'clock.|Load the front hip, then push back to the middle.','Take a shorter step.');
x('cossack','Cossack Squats','lunge',2,'LnF','0;95,95;265,265;140,140;220,220@b','14;100,90;250,260;108,196;248,248@b','Stand very wide.|Sit into one hip and keep the other leg straight.|Shift across to the other side.','Go only as low as is comfortable.');
x('latlift','Lateral Lunge Lift','lunge',3,'LsF','0;140,240;220,120;178,180;250,182@b','20;140,150;200,190;118,190;225,225@b','Lunge out to the side.|Push off and drive that knee up as you stand.|Pause for balance before the next rep.','Tap the foot down instead of lifting the knee.');
x('bulgarian','Bulgarian Split Squats','lunge',3,'scnB','4;178,176;;165,182;205,262@f','14;178,176;;98,196;196,285@f','Rest the back foot on a sofa or chair.|Lower for 3 seconds.|Drive up through the front foot.','Do ordinary split squats.');
x('lungedrive','Dumbbell Lunge to Knee Drive','lunge',3,'sdn','0;178,178;;90,180;182,180@g','8;180,180;;190,262;94,182@g','Hold the dumbbells at your sides.|Step back into a lunge.|Stand up into a high knee on the same leg.','Leave the dumbbells down.');

/* ---------- Glutes and hamstrings: hinges ---------- */
x('kbdl','Kettlebell Deadlift','hinge',1,'k','58;180,180;;135,198;@f','0;178,178;;179,180;@f','Stand with the kettlebell between your ankles.|Push your hips back with a long spine and grip the handle.|Stand up by squeezing your glutes, then lower slowly.','Raise the bell on a step or thick book.');
x('hipthrustk','Kneeling Hip Thrust','hinge',1,'L','28;150,60;;128,270;@k','0;150,60;;180,270;@k','Kneel with knees hip-width apart.|Sit your hips back to your heels.|Drive forward and squeeze your glutes at the top.','Put a cushion under your knees.');
x('goodmorning','Good Mornings','hinge',1,'','0;150,20;;179,180;@f','70;215,95;;160,186;@f','Hands across your chest, soft knees.|Push your hips straight back until you feel your hamstrings.|Squeeze your glutes to stand.','Make the movement smaller.');
x('slrdl','Single-Leg RDL','hinge',2,'Ls','0;178,178;;179,180;200,240@f','78;180,180;;176,182;262,262@f','Stand on one leg with a soft knee.|Tip forward as the other leg reaches back.|Keep hips square and pull yourself upright.','Keep the back toes on the floor.');
x('kbsumo','Kettlebell Sumo Deadlift','hinge',2,'kF','6;176,180;184,180;125,190;235,170@b','0;174,178;186,182;155,170;205,190@b','Take a wide stance with toes slightly out.|Grip the bell with a flat back.|Push the floor away and stand tall.','Raise the bell on a step or thick book.');
x('stagrdl','Staggered Dumbbell RDL','hinge',2,'sd','0;176,176;;176,180;195,215@f','66;180,180;;160,186;185,230@f','Set one foot half a step behind the other.|Slide the dumbbells down your front thigh.|Lower for 3 seconds, then stand.','Bring the feet closer together.');
x('swing','Kettlebell Swing','hinge',3,'kb','62;215,218;;150,192;@f','0;95,92;;179,180;@f','Only do this once deadlifts feel easy.|Hike the bell back between your legs.|Snap your hips forward so the bell floats to chest height. Your arms only guide it.','Do kettlebell deadlifts instead.');
x('slrdld','Dumbbell Single-Leg RDL','hinge',3,'sd','0;178,178;;179,180;200,240@f','80;180,180;;176,182;264,264@f','Hold the dumbbells and stand on one leg.|Lower for 3 seconds with hips square.|Pause, then stand without wobbling.','Leave the dumbbells down.');
x('suitcase','Suitcase Deadlift','hinge',3,'sk','50;180,180;200,200;128,200;@f','0;178,178;182,182;179,180;@f','Place the kettlebell beside one foot.|Hinge down and grip it with one hand.|Stand without leaning to either side.','Raise the bell on a step or thick book.');

/* ---------- Glutes: bridges ---------- */
x('bridge','Glute Bridges','bridge',1,'L',LIEBENT,BRIDGE,'Lie with your heels close to your hips.|Press through your heels and lift your hips.|Squeeze for 1 second and lower slowly.','Lift only as high as is comfortable.');
x('frog','Frog Pumps','bridge',1,'L','270;90,90;;50,150;@f','236;90,90;;72,180;@f','Lie with the soles of your feet together, knees wide.|Press the outer edges of your feet down.|Pump your hips up with a hard squeeze.','Keep your feet flat and hip-width.');
x('march','Glute Bridge Marches','bridge',1,'L',BRIDGE,'232;90,90;;0,90;80,186@g','Hold a bridge with level hips.|Lift one knee over your hip.|Lower it with control and swap.','Lower your hips between reps.');
x('kbbridge','Kettlebell Glute Bridge','bridge',2,'k','270;85,85;;40,140;@f','232;78,86;;80,186;@f','Rest the kettlebell on your hip bones with a towel under it.|Lift your hips and hold for 2 seconds.|Lower for 3 seconds.','Use a dumbbell.');
x('walkout','Glute Bridge Walkout','bridge',2,'L',BRIDGE,'252;90,90;;98,112;@s','Lift into a bridge.|Take small steps out until your legs are nearly straight.|Walk back in with hips high.','Take only two steps out.');
x('slbridge','Single Leg Glute Bridges','bridge',2,'Ls','270;90,90;;50,50;40,140@g','232;90,90;;55,55;80,186@g','Extend one leg with knees level.|Press through the other heel to lift.|Keep your hips level and lower slowly.','Rest the free foot on the floor.');
x('sofathrust','Sofa Hip Thrust','bridge',3,'cB','262;90,90;;30,80;@s','240;90,90;;75,120;@s','Lie down with your heels on the sofa edge.|Dig your heels in and lift your hips.|Hold for 2 seconds at the top.','Do ordinary glute bridges.');
x('hamplank','Long Lever Hamstring Plank','bridge',3,'Lh','256;180,270;;104,104;@s','256;180,270;;104,104;@s','Lie on your back propped on your elbows.|Walk your heels out until your legs are nearly straight.|Lift your hips and hold.','Bend your knees more.');
x('slsofa','Raised Single-Leg Bridge','bridge',3,'scB','266;90,90;;20,20;30,80@s','240;90,90;;40,40;75,120@s','Put one heel on the sofa edge and lift the other leg.|Press down to raise your hips.|Lower for 3 seconds.','Use both feet.');

/* ---------- Hips and inner thighs ---------- */
x('abduct','Side Lying Abduction','sidehip',1,'Ls','270;300,240;90,90;90,90;90,90@b','270;300,240;90,90;58,58;90,90@b','Lie on your side in one long line.|Lift the top leg with toes facing forward.|Lower slowly without resting it.','Bend the bottom knee.');
x('adduct','Adductor Lifts','sidehip',1,'Ls','270;300,240;90,90;60,150;90,90@b','270;300,240;90,90;60,150;74,74@b','Lie on your side with the top foot in front.|Lift the straight bottom leg.|Pause, then lower with control.','Make the lift smaller.');
x('rainbow','Rainbow Leg Lifts','sidehip',1,'Lsw','76;180,180;;250,250;180,270@h','76;180,180;;282,282;180,270@h','Start on hands and knees with one leg long.|Sweep the foot up and over in an arc.|Tap down on each side and keep your hips still.','Rest on your forearms.');
x('hydrant','Fire Hydrants','sidehip',1,'sw',QUAD,'76;180,180;;150,250;180,270@h','Start on hands and knees.|Lift one bent knee out to the side.|Keep your weight even and lower slowly.','Rest on your forearms.');
x('donkey','Bear Donkey Kicks','sidehip',2,'Lw',BEAR,'84;180,180;;275,350;160,245@h','Hover your knees just off the mat.|Kick one bent leg up and back.|Return to the hover and swap.','Keep your knees on the mat.');
x('clam','Side Plank Clamshells','sidehip',2,'Ls','288;180,90;60,60;105,266;105,266@h','288;180,90;60,60;66,205;105,266@h','Rest on your elbow and bottom knee with hips lifted.|Open the top knee like a shell.|Close it slowly without dropping your hips.','Keep your hips on the mat.');
x('kbstep','Lateral Leg Raise Squat','sidehip',2,'Fn','0;140,240;220,120;118,180;242,180@b','0;140,240;220,120;135,135;184,180@b','Sit into a squat.|As you stand, lift one leg out to the side.|Lower it into the next squat and swap.','Tap the toe down instead of lifting.');
x('star','Star Plank','sidehip',3,'Lshw','291;180,180;0,0;80,80;111,111@h','291;180,180;0,0;72,72;111,111@h','Set a side plank on your hand or elbow.|Lift the top arm and leg.|Hold a straight line and keep breathing.','Rest your bottom knee on the mat.');
x('copen','Short Lever Copenhagen','sidehip',3,'LshcB','285;180,90;60,60;100,100;120,170@h','285;180,90;60,60;100,100;120,170@h','Lie side-on with your top knee on a chair seat.|Lift your hips and press the knee down.|Hold with the bottom leg off the floor.','Keep the bottom foot on the floor.');

/* ---------- Chest: push-up ladder, levels 1 to 5 ---------- */
x('counter','Counter Push-Ups','push',1,'C','36;135,135;;216,216;@f','42;245,100;;222,222;@f','Hands on a kitchen counter, body in one line.|Lower your chest to the edge for 3 seconds.|Push away and keep your ribs down.','Use a wall.');
x('counterpause','Counter Push-Ups With Pause','push',1,'C','36;135,135;;216,216;@f','42;245,100;;222,222;@f','Set up at the counter with straight arms.|Lower and hold for 2 seconds near the edge.|Push away strongly.','Skip the pause.');
x('kneepush','Knee Push-Ups','push',2,'Lw',KPLANK,'80;282,152;;260,310;@h','Hands a little wider than shoulders, knees down.|Lower in one line from knees to head.|Push the floor away.','Go back to the counter.');
x('kneehr','Knee Hand Release Push-Ups','push',2,'Lw',KPLANK,'86;285,95;;266,310;@k','Lower all the way to the mat from your knees.|Lift your hands for a moment.|Put them back and push up in one piece.','Go back to the counter.');
x('sofapush','Sofa Push-Ups','push',3,'cC','58;155,155;;238,238;@f','68;262,125;;248,248;@f','Hands on a firm sofa seat or low step.|Lower for 3 seconds with elbows at 45 degrees.|Push up without letting your hips sag.','Do knee push-ups.');
x('sofapause','Sofa Push-Ups With Pause','push',3,'cC','58;155,155;;238,238;@f','68;262,125;;248,248;@f','Hands on a firm sofa seat or low step.|Hold for 2 seconds at the bottom.|Push up in one straight line.','Do knee push-ups.');
x('negpush','Slow-Lowering Push-Ups','push',4,'w',PLANK,'85;280,150;;265,265;@h','Start in a full plank on your toes.|Lower for 5 seconds to the mat.|Drop your knees and push back up.','Lower from your knees.');
x('walkpush','Walkout to Push-Up','push',4,'Lw','112;150,160;;205,195;@f','69;180,180;;249,249;@f','From standing, walk your hands out to a plank.|Do one push-up, on knees if you need to.|Walk your hands back and stand.','Skip the push-up.');
x('fullpush','Full Push-Ups','push',5,'w',PLANK,'85;280,150;;265,265;@h','Set a strong plank on your toes.|Lower until your elbows reach about 90 degrees.|Push up and keep your body in one line.','Switch to knees when your form slips.');
x('hrpush','Hand Release Push-Ups','push',5,'Lw',PLANK,'88;285,95;;268,268;@f','Lower your whole body to the mat.|Lift your hands briefly.|Push up without sagging.','Do them from your knees.');
x('tappush','Push-Up Shoulder Taps','push',5,'Lw','85;280,150;;265,265;@h','69;130,300;180,180;249,249;@g','Do one push-up.|At the top, tap each shoulder.|Keep your hips from rocking.','Do the push-up from your knees.');

/* ---------- Chest: floor work ---------- */
x('floorpress','Dumbbell Floor Press','chest',1,'d','270;90,0;;40,140;@f','270;0,0;;40,140;@f','Lie with knees bent and elbows on the floor.|Press the dumbbells up over your chest.|Lower for 4 seconds.','Press one arm at a time.');
x('fly','Dumbbell Floor Fly','chest',1,'d','270;80,60;;40,140;@f','270;0,0;;40,140;@f','Hold the dumbbells over your chest, elbows soft.|Open your arms wide for 4 seconds.|Bring them together as if hugging a tree.','Open only halfway.');
x('squeeze','Squeeze Press','chest',2,'d','270;80,350;;40,140;@f','270;0,0;;40,140;@f','Press the two dumbbells hard together.|Keep squeezing as you press up.|Lower for 4 seconds without losing the squeeze.','Rest your elbows on the floor each rep.');
x('scappush','Scapular Pushups','chest',2,'Lw',PLANK,'72;180,180;;250,250;@h','Hold a high plank with straight arms.|Let your chest sink between your shoulder blades.|Push the floor away to spread them.','Do it on your knees.');
x('bridgepress','Bridge Floor Press','chest',2,'d','232;90,0;;80,186;@f','232;0,0;;80,186;@f','Hold a glute bridge.|Press the dumbbells up and lower slowly.|Keep your hips high the whole time.','Keep your hips on the floor.');
x('oneandhalf','One-and-a-Half Press','chest',3,'d','270;90,0;;40,140;@f','270;0,0;;40,140;@f','Press all the way up.|Lower fully, press halfway, then lower again.|That counts as one rep.','Do ordinary floor presses.');

/* ---------- Shoulders ---------- */
x('press','Dumbbell Shoulder Press','shoulder',1,'dF','0;115,10;245,350;172,178;188,182@b','0;12,4;348,356;172,178;188,182@b','Stand tall with dumbbells at your shoulders.|Press up without arching your back.|Lower for 3 seconds.','Sit on a chair.');
x('lateral','Lateral Raise','shoulder',1,'dF',FSTAND,'0;95,95;265,265;172,178;188,182@b','Stand with soft elbows.|Raise your arms to shoulder height.|Lower for 3 seconds.','Bend your elbows more.');
x('arnold','Rotating Shoulder Press','shoulder',2,'dF','0;160,20;200,340;172,178;188,182@b','0;12,4;348,356;172,178;188,182@b','Start with palms facing you at chin height.|Turn your palms forward as you press up.|Reverse it slowly.','Do an ordinary shoulder press.');
x('frontlat','Front and Side Raise','shoulder',2,'d',STAND,'0;90,90;;178,180;182,180@f','Raise both arms in front to shoulder height and lower.|Next rep, raise them out to the sides.|Keep alternating.','Use one arm at a time.');
x('dogtap','Down-Dog Toe Taps','shoulder',2,'Lw',PLANK,'130;130,130;190,190;214,214;@h','Start in a high plank.|Push your hips up and back.|Reach one hand to the opposite foot and swap.','Bend your knees.');
x('pike','Pike Push-Ups','shoulder',3,'Lw',DOG,'140;60,190;;222,214;@f','Lift your hips into an upside-down V.|Bend your elbows and lower your head towards the mat.|Push the floor away.','Keep the range small.');
x('shtap','Plank Shoulder Taps','shoulder',3,'Lw',PLANK,'69;130,300;180,180;249,249;@g','Hold a high plank with feet wide.|Tap one hand to the opposite shoulder.|Swap without rocking your hips.','Do it on your knees.');
x('halo','Kneeling Dumbbell Halo Press','shoulder',3,'d','0;160,30;;180,270;@k','0;8,2;;180,270;@k','Kneel tall holding both dumbbells at your chest.|Circle them around your head.|Press overhead, lower, and change direction.','Skip the press.');

/* ---------- Triceps ---------- */
x('kickback','Tricep Kickbacks','tri',1,'d','62;255,180;;160,190;@f','62;255,255;;160,190;@f','Hinge forward with elbows high by your ribs.|Straighten your arms behind you.|Squeeze for 1 second and return slowly.','Do one arm at a time.');
x('ohtri','Overhead Tricep Extension','tri',1,'d','0;8,200;;178,180;182,180@f','0;8,4;;178,180;182,180@f','Hold both dumbbells overhead.|Bend your elbows to lower them behind your head.|Straighten without flaring your elbows.','Use one dumbbell.');
x('skull','Floor Tricep Extension','tri',2,'d','270;0,280;;40,140;@f','270;0,0;;40,140;@f','Lie down with arms straight over your shoulders.|Bend only your elbows and lower towards your temples.|Straighten slowly.','Use one dumbbell with both hands.');
x('closepress','Close-Grip Floor Press','tri',2,'d','270;95,350;;40,140;@f','270;0,0;;40,140;@f','Lie down with elbows tucked to your ribs.|Press up with palms facing each other.|Lower for 4 seconds.','Pause with elbows on the floor.');
x('diamond','Diamond Push-Ups From Knees','tri',3,'Lw',KPLANK,'80;282,152;;260,310;@h','From your knees, bring your hands close together.|Lower with elbows brushing your ribs.|Push up strongly.','Do it at the counter.');
x('commando','Commando Plank','tri',3,'Lw',EPLANK,PLANK,'Start in an elbow plank.|Press up one hand at a time.|Lower back down and lead with the other arm next.','Do it on your knees.');
x('kicksq','Kickback Pulses','tri',3,'d','62;255,235;;160,190;@f','62;262,262;;160,190;@f','Hinge forward and straighten your arms behind you.|Pulse the dumbbells up in small movements.|Keep your neck long.','Take a break every 10 pulses.');

/* ---------- Biceps ---------- */
x('curl','Bicep Curls','bi',1,'d',STAND,'0;176,20;;178,180;182,180@f','Stand tall with elbows by your sides.|Curl up with palms facing up.|Lower for 3 seconds.','Swap arms each rep.');
x('hammer','Hammer Curls','bi',1,'d',STAND,'0;174,30;;178,180;182,180@f','Hold the dumbbells with palms facing in.|Curl up without swinging.|Lower for 3 seconds.','Swap arms each rep.');
x('curlpress','Curl to Press','bi',2,'d',STAND,'0;10,4;;178,180;182,180@f','Curl the dumbbells to your shoulders.|Press them overhead.|Reverse the path slowly.','Leave out the press.');
x('halfcurl','Half-and-Half Curls','bi',2,'d','0;178,92;;178,180;182,180@f','0;176,20;;178,180;182,180@f','Do 5 curls from the bottom to halfway.|Do 5 from halfway to the top.|Finish with full curls until time is up.','Do full curls only.');
x('zottman','Rotating Curls','bi',3,'d',STAND,'0;176,20;;178,180;182,180@f','Curl up with palms facing up.|Turn your palms down at the top.|Lower for 4 seconds.','Do ordinary curls.');
x('squatcurl','Squat-Hold Curls','bi',3,'dn','28;160,150;;112,200;@f','28;160,30;;112,200;@f','Hold a half squat.|Curl without moving your body.|Keep your chest lifted.','Stand up for the curls.');

/* ---------- Back: pulls ---------- */
x('dbrow','Bent-Over Dumbbell Row','pull',1,'d','65;180,180;;155,190;@f','65;262,180;;155,190;@f','Hinge forward with a long back.|Pull your elbows to your hips and squeeze for 2 seconds.|Lower for 3 seconds.','Rest one hand on a chair.');
x('bentraise','Bent-Over Arm Raise','pull',1,'Ld','65;180,180;;155,190;@f','65;65,65;;155,190;@f','Hinge forward with soft knees.|Raise your arms in line with your ears.|Lower slowly. Add dumbbells only if your back stays flat.','Leave the dumbbells down.');
x('snow','Snow Angels','pull',1,'L','68;248,248;;155,190;@f','68;68,68;;155,190;@f','Hinge forward with arms by your hips.|Sweep them wide and round to overhead.|Return the same way and squeeze your shoulder blades.','Do it lying face down.');
x('kbrow','Kettlebell Row','pull',2,'sk','62;180,180;150,150;150,190;170,205@f','62;262,180;150,150;150,190;170,205@f','Rest one hand on your thigh or a chair.|Pull the kettlebell towards your hip.|Lower for 3 seconds without twisting.','Use both 3 kg dumbbells in one hand.');
x('revfly','Reverse Fly','pull',2,'d','66;180,180;;155,190;@f','66;285,290;;155,190;@f','Hinge forward with soft elbows.|Open your arms wide to shoulder height.|Squeeze your shoulder blades and lower slowly.','Leave the dumbbells down.');
x('kneerow','Knee Plank Rows','pull',2,'Ldw',KPLANK,'56;262,180;180,180;236,300;@g','Hold a plank from your knees with hands on the dumbbells.|Row one elbow to your hip.|Lower it quietly and swap.','Do it on hands and knees.');
x('plankrow','High Plank Rows','pull',3,'Ldw',PLANK,'69;262,180;180,180;249,249;@g','Hold a high plank with wide feet.|Row one elbow up without twisting.|Lower and swap.','Drop your knees.');
x('kbrowpause','Kettlebell Row With Pause','pull',3,'sk','62;180,180;150,150;150,190;170,205@f','62;262,180;150,150;150,190;170,205@f','Set up with one hand on your thigh or a chair.|Row the bell and hold for 2 seconds at the top.|Lower for 3 seconds.','Skip the pause.');
x('rowkick','Row to Kickback','pull',3,'d','64;180,180;;155,190;@f','64;258,250;;155,190;@f','Hinge forward and row the dumbbells to your hips.|Straighten your arms behind you.|Bend, lower slowly and repeat.','Do only the row.');

/* ---------- Back: floor ---------- */
x('superpulse','Superman Pulses','prone',1,'Lb','86;84,84;;274,274;@b','78;72,72;;284,284;@b','Lie face down with arms forward.|Lift your chest and legs a little.|Pulse gently and look at the mat.','Keep your feet down.');
x('swim','Prone Swimming','prone',1,'Lb','80;66,66;88,88;272,272;286,286@b','80;88,88;66,66;286,286;272,272@b','Lie face down and lift slightly.|Flutter the opposite arm and leg.|Keep your neck long and breathe.','Move only your arms.');
x('birddog','Bird Dog','prone',1,'Lsw','80;200,120;180,180;130,250;180,270@g','76;76,76;180,180;272,272;180,270@g','Start on hands and knees.|Reach the opposite arm and leg away.|Draw elbow to knee under you and repeat.','Move only the leg.');
x('cobrapush','Cobra Push-Up','prone',1,'L','88;285,110;;270,270;@b','52;205,165;;270,270;@b','Lie face down with hands by your ribs.|Lift your chest using your back first, then your arms.|Lower one bone at a time.','Make the lift smaller.');
x('superlat','Superman to Lat Pulldown','prone',2,'Lb','80;75,75;;276,276;@b','78;258,66;;276,276;@b','Lift your chest with arms long.|Pull your elbows down to your ribs.|Reach forward again without dropping your chest.','Rest your chest between reps.');
x('swimpull','Prone Swimmer Pulls','prone',2,'Lb','82;78,78;;272,272;@b','80;262,262;;272,272;@b','Lie face down with arms forward.|Sweep your arms round to your hips.|Return slowly with hands off the floor.','Rest your forehead on a towel.');
x('birdpulse','Bird Dog Pulse','prone',2,'Lsw','76;80,80;180,180;264,264;180,270@g','76;70,70;180,180;280,280;180,270@g','Reach the opposite arm and leg away.|Pulse both up a few centimetres.|Keep your hips level.','Move only the leg.');
x('revplank','Reverse Plank','prone',3,'Lhw',RPLANK,RPLANK,'Sit with hands behind your hips.|Lift your hips into a straight line.|Open your chest and hold.','Bend your knees into a tabletop.');
x('revlift','Reverse Plank Leg-Lifts','prone',3,'Lw',RPLANK,'292;180,180;;80,80;112,112@h','Hold a reverse plank.|Lift one straight leg without dropping your hips.|Lower and swap.','Hold without the leg lift.');
x('revknee','Reverse Plank Knee-Drive','prone',3,'Lw',RPLANK,'292;180,180;;30,130;112,112@h','Hold a reverse plank.|Draw one knee towards your chest.|Straighten it and swap.','Hold without the knee drive.');

/* ---------- Core: planks ---------- */
x('eplank','Elbow Plank','plank',1,'Lh',EPLANK,EPLANK,'Elbows under your shoulders.|Squeeze your glutes and pull your ribs down.|Stop when your hips start to sag.','Rest your knees on the mat.');
x('kneeside','Bent Knee Side Plank','plank',1,'Lsh','292;180,90;0,0;112,268;@h','292;180,90;0,0;112,268;@h','Rest on one elbow with knees bent.|Lift your hips into a straight line.|Reach the top arm up and hold.','Rest briefly halfway.');
x('tablehold','Tabletop Reverse Plank','plank',1,'Lhw',TABLE,TABLE,'Sit with hands behind you and feet flat.|Lift your hips level with your knees.|Open your chest and hold.','Lift your hips halfway.');
x('saw','Body Saw Plank','plank',2,'L','80;180,90;;260,260;@h','80;205,90;;260,260;@h','Hold an elbow plank.|Rock forward and back from your toes.|Keep your lower back still.','Make the movement smaller.');
x('sideplank','Side Plank','plank',2,'Lsh','282;180,90;0,0;102,102;@h','282;180,90;0,0;102,102;@h','Stack your feet with your elbow under your shoulder.|Lift your hips into a straight line.|Hold and breathe.','Bend your bottom knee.');
x('kneechest','Knees to Chest Plank','plank',2,'Lw',PLANK,'74;180,180;;122,236;249,249@h','Hold a high plank.|Bring one knee slowly to your chest and pause.|Return and swap.','Raise your hands on a sofa.');
x('hipdip','Side Plank Hip-Dips','plank',3,'Ls','300;180,90;0,0;95,95;@h','280;180,90;0,0;104,104;@h','Hold a side plank.|Lower your hip towards the mat.|Lift a little higher than your start.','Bend your bottom knee.');
x('longplank','Long Elbow Plank','plank',3,'h','82;160,90;;262,262;@h','82;160,90;;262,262;@h','Set an elbow plank, then move your elbows a little forward.|Squeeze everything.|Stop when your lower back takes over.','Move your elbows back under your shoulders.');
x('planktwist','High Plank Knee Twists','plank',3,'Lw',PLANK,'74;180,180;;130,215;249,249@h','Hold a high plank.|Drive one knee towards the opposite elbow.|Return and swap with control.','Raise your hands on a sofa.');

/* ---------- Core: front ---------- */
x('deadbug','Dead Bug','flex',1,'L',DEADBUG,'270;285,285;0,0;0,90;80,82@b','Press your lower back into the mat.|Lower the opposite arm and leg slowly.|Return and swap without arching.','Move only your legs.');
x('legraise','Leg Raises','flex',1,'L','270;90,90;;2,2;@b','270;90,90;;68,68;@b','Lie down with legs up and hands under your hips.|Lower your legs only as far as your back stays flat.|Lift them back up.','Bend your knees.');
x('revcrunch','Reverse Crunches','flex',1,'L','270;90,90;;10,100;@s','256;90,90;;330,60;@s','Lie with knees over hips.|Curl your hips off the mat.|Lower slowly without swinging.','Make the curl smaller.');
x('hollow','Bent Knee Hollow Hold','flex',2,'Lh','296;85,85;;30,95;@b','296;85,85;;30,95;@b','Lift your shoulders with knees bent over your hips.|Reach your arms forward.|Keep your lower back pressed down and hold.','Keep your head down.');
x('slcrunch','Straight Leg Crunches','flex',2,'L','270;10,10;;5,5;@b','302;35,35;;5,5;@b','Lie with your legs straight up.|Reach towards your toes and lift your shoulders.|Lower slowly.','Bend your knees.');
x('flutter','Flutter Kicks','flex',2,'L','290;90,90;;62,62;76,76@b','290;90,90;;76,76;62,62@b','Lie down and press your lower back into the mat.|Make small fast kicks.|Raise your legs higher if your back arches.','Keep your head down and legs higher.');
x('ecclegs','Eccentric Leg Raises','flex',2,'L','270;90,90;;2,2;@b','270;90,90;;74,74;@b','Start with your legs straight up.|Take 5 seconds to lower them.|Bend your knees to bring them back.','Stop halfway down.');
x('butterflysit','Butterfly Sit-Ups','flex',3,'L','270;285,285;;62,150;@b','20;85,85;;62,150;@b','Lie with the soles of your feet together.|Roll up to sitting and reach past your feet.|Roll down slowly.','Use your hands to help.');
x('sprinter','Sprinter Crunches','flex',3,'L','270;100,60;80,80;84,84;@b','330;110,30;240,170;25,120;84,84@b','Lie long with elbows bent.|Sit up and drive one knee to the opposite elbow.|Lower and swap.','Do bicycle crunches.');
x('scissor','Vertical Scissor Kicks','flex',3,'L','290;60,60;;5,5;72,72@b','290;60,60;;72,72;5,5@b','Lie with one leg up and one low.|Swap them in a steady scissor.|Keep your lower back down.','Keep both legs higher.');
x('openclose','Seated Leg Open-Close','flex',3,'L','318;190,190;;66,66;@b','318;190,190;;66,66;54,54@b','Lean back on your hands with legs lifted.|Open and close your legs.|Keep your chest lifted.','Bend your knees.');

/* ---------- Core: sides ---------- */
x('seattwist','Seated Oblique Twist','oblique',1,'L','330;80,100;;48,132;@b','330;130,150;;48,132;@b','Sit and lean back with heels down.|Turn your ribs from side to side.|Move slowly and keep your chest up.','Lean back less.');
x('crab','Crab Knee Touches','oblique',1,'Lw',TABLE,'292;180,180;70,95;30,140;90,180@h','Lift into a crab with hips up.|Bring the opposite hand and knee together.|Swap sides with hips high.','Lower your hips between reps.');
x('heeltap','Heel Taps','oblique',1,'','290;95,95;;40,140;@f','290;80,80;100,100;40,140;@f','Lie with knees bent and shoulders lifted.|Reach side to side to tap each heel.|Keep your chin off your chest.','Rest your head between taps.');
x('bicycle','Bicycle Crunches','oblique',2,'L','296;335,235;;350,110;78,78@b','296;335,235;;78,78;350,110@b','Hands behind your head, shoulders lifted.|Turn one shoulder to the opposite knee.|Swap slowly and stretch the leg long.','Keep both feet higher.');
x('wipers','Windshield Wipers','oblique',2,'L','270;85,85;;12,100;@b','270;85,85;;45,125;@b','Lie with arms wide and knees over hips.|Lower both knees to one side.|Use your waist to bring them back and swap.','Lower only halfway.');
x('suitmarch','Suitcase March','oblique',2,'sk',STAND,'0;178,178;182,184;95,180;182,180@g','Hold the kettlebell at one side.|March slowly without leaning.|Stand as if someone is measuring your height.','Use both dumbbells in one hand.');
x('twistbal','Oblique Twist Balance','oblique',3,'L','328;80,100;;55,85;@b','328;130,150;;55,85;@b','Sit and lean back with your feet off the floor.|Turn your ribs from side to side.|Keep your legs still.','Keep your heels down.');
x('climbreach','Mountain Climber Reach','oblique',3,'Lsw','125;128,128;;300,300;214,214@h','74;180,180;;122,236;249,249@h','From down-dog, lift one leg high.|Shift forward and bring the knee to your elbow.|Push back and reach the leg up again.','Keep the foot low.');

/* ---------- Heart rate ---------- */
x('lowjack','Low-Impact Jacks','cardio',1,'LF','0;165,170;195,190;176,180;184,180@b','0;25,8;335,352;178,180;215,215@b','Step one foot out as your arms sweep up.|Step in and swap sides.|Find a quick, light rhythm.','Lift your arms to shoulder height only.');
x('crossmarch','Standing Cross Crawl March','cardio',1,'L','0;150,40;200,240;90,180;182,180@g','0;200,240;150,40;182,180;90,180@f','March with high knees.|Bring the opposite elbow towards each knee.|Stay tall and pick up the pace.','March lower and slower.');
x('speed','Speedskaters','cardio',1,'LF','35;160,170;250,270;140,190;205,215@b','325;110,90;200,190;155,145;220,170@b','Stand wide and hinge a little.|Sweep the opposite hand towards each foot.|Keep a smooth, brisk rhythm.','Reach only to your knees.');
x('inch','Inchworms','cardio',1,'Lw','118;160,165;;200,192;@f',PLANK.replace('@h','@f'),'Fold forward and walk your hands out to a plank.|Pause for one breath.|Walk your hands back and stand tall.','Bend your knees.');
x('highland','Highland Jacks','cardio',2,'LF','0;95,95;265,265;178,180;182,180@b','0;95,95;265,265;150,165;210,195@b','Hold your arms out at shoulder height.|Hop or step your feet out and in.|Land softly with bent knees.','Step instead of hopping.');
x('climber','Mountain Climbers','cardio',2,'Lw','72;180,180;;122,236;249,249@h','72;180,180;;249,249;122,236@h','Hold a high plank.|Run your knees in one at a time.|Keep your hips low and shoulders over your hands.','Raise your hands on a sofa.');
x('bearcrawl','Bear Crawl','cardio',2,'Lw','86;170,170;190,190;150,245;175,255@b','86;190,190;170,170;175,255;150,245@b','Hover your knees just off the mat.|Take small steps with the opposite hand and foot.|Go two steps forward and two back.','Hold still and lift one hand at a time.');
x('stepback','Bear Step Backs','cardio',2,'Lw',BEAR,'78;180,180;;245,245;160,245@h','Hover on hands and toes.|Step one foot back to a plank, then return.|Swap legs and keep your hips still.','Lower your knees between steps.');
x('jacks','Jumping Jacks','cardio',2,'LjF','0;165,170;195,190;176,180;184,180@b','0;25,8;335,352;155,155;205,205@b','Jump your feet out as your arms swing up.|Jump back in.|Land softly.','Do low-impact jacks.');
x('stance','Stance Switches','cardio',2,'LjF','8;150,60;210,300;170,185;190,175@b','20;150,60;210,300;125,195;235,165@b','Hop from a narrow stance to a wide half squat.|Hop back in.|Keep the landings quiet.','Step out and in.');
x('skater','Skater Jumps','cardio',3,'LjF','20;130,120;230,240;165,185;205,250@b','340;120,110;230,240;155,110;195,175@b','Leap sideways from one foot to the other.|Land with a soft knee.|Pause for balance before the next leap.','Step instead of leaping.');
x('squatjump','Squat Jumps','cardio',3,'Ljn','28;95,95;;104,200;@f','0;200,200;;178,180;@f^16','Sit into a squat.|Jump up and reach tall.|Land softly, straight into the next squat.','Rise onto your toes instead.');
x('skier','Skier Jumps','cardio',3,'Lj','45;235,240;;130,205;@f','5;60,50;;170,185;@f^14','Stand with feet together and hinge like a skier.|Swing your arms and hop side to side.|Stay light on your feet.','Step side to side.');
x('frogger','Bear to Frogger','cardio',3,'Lw',PLANK,'70;180,180;;75,205;@h','Hold a high plank.|Step or hop your feet to the outside of your hands.|Return to the plank.','Step one foot at a time.');
x('plankjack','Fast Step-Out Plank','cardio',3,'w',PLANK,'69;180,180;;249,249;240,246@h','Hold a high plank.|Step your feet out and in quickly.|Keep your hips level.','Raise your hands on a sofa.');

/* ---------- Warm-up ---------- */
x('kneehug','Alternating Knee Hugs','warm',1,'Ll',STAND,'0;130,60;;70,185;182,180@g','Stand tall and hug one knee to your chest.|Release and swap.');
x('cradle','Alternating Hip Cradles','warm',1,'LlF',FSTAND,'0;150,230;210,130;110,250;186,182@b','Lift one shin across your body and support it with both hands.|Stand tall, then swap.');
x('hurdle','Reverse Hurdle Steps','warm',1,'LlF',FSTAND,'0;130,230;230,130;95,180;186,182@b','Lift one knee and open it out to the side.|Step down behind and swap.');
x('prayer','Prayer Squat Opener','warm',1,'LlnF','0;150,250;210,110;112,185;248,175@b','6;150,250;210,110;100,190;260,170@b','Sit into a wide squat with palms together.|Press your knees open with your elbows and rock side to side.');
x('ninety','90/90 Hip Openers','warm',1,'Ll','0;85,85;;86,268;96,272@b','14;85,85;;96,270;84,266@b','Sit with both knees bent to one side.|Lift your knees over to the other side and stay tall.');
x('swings','Forward Leg Swings','warm',1,'LlsW','0;120,95;270,270;140,140;182,180@g','0;120,95;270,270;215,215;182,180@g','Hold a wall.|Swing one leg forward and back in a relaxed arc.');
x('armcircle','Arm Circles','warm',1,'LuF','0;60,60;300,300;172,178;188,182@b','0;130,130;230,230;172,178;188,182@b','Circle your arms forwards for half the time.|Then circle them backwards.');
x('robot','Robot Arms','warm',1,'LuF','0;92,2;268,358;172,178;188,182@b','0;92,178;268,182;172,178;188,182@b','Hold your elbows out at shoulder height.|Rotate your forearms up and down slowly.');
x('scap','Kneeling Scapular Activation','warm',1,'Lu',QUAD,'82;180,180;;180,270;@h','On hands and knees with straight arms.|Sink your chest, then push the floor away.');
x('catcow','Kneeling Cat-Cow','warm',1,'Lua','70;180,180;;180,270;@h','86;180,180;;180,270;@h','On hands and knees, round your back as you breathe out.|Lift your chest as you breathe in.');
x('chestdyn','Dynamic Chest Stretch','warm',1,'LuF','0;88,88;272,272;172,178;188,182@b','0;110,250;250,110;172,178;188,182@b','Open your arms wide.|Cross them in front, then open again.');
x('dynneedle','Dynamic Thread the Needle','warm',1,'Lus','100;200,250;180,180;180,270;@g','76;10,5;180,180;180,270;@g','On hands and knees, slide one arm under your chest.|Sweep it up to the ceiling and follow with your eyes.');
x('beardog','Bear to Down-Dog','warm',1,'Lwa',BEAR,DOG,'Hover your knees off the mat.|Push your hips up and back, then return.');
x('trunk','Standing Trunk Twists','warm',1,'LaF','0;110,240;250,120;172,178;188,182@b','0;80,60;250,240;172,178;188,182@b','Stand with soft knees.|Turn side to side and let your arms swing.');
x('windmill','Windmill Twists','warm',1,'LaF','0;92,92;268,268;155,160;205,200@b','70;180,180;0,0;155,160;205,200@b','Stand wide with your arms out.|Fold and reach one hand to the opposite foot, then swap.');
x('ohreach','Alternating Overhead Reach','warm',1,'LaF','12;5,355;200,190;172,178;188,182@b','348;160,170;355,5;172,178;188,182@b','Stand tall and reach one arm up and over.|Swap sides in a smooth rhythm.');

x('gorilla','Gorilla Squats','warm',1,'Lln','50;170,175;;140,200;@f','105;175,180;;165,190;@f','Hold your toes in a low squat with your chest up.|Lift your hips to stretch your hamstrings, then sink again.');
x('pedal','Downward Dog Pedal','warm',1,'Llw','130;130,130;;200,235;214,214@h','130;130,130;;214,214;200,235@h','Hold a down-dog.|Bend one knee and press the other heel down, then swap.');
x('adrock','Adductor Rocks','warm',1,'Lls','80;180,150;;180,270;120,120@h','66;160,130;;150,270;112,112@h','On hands and knees, stretch one leg out to the side.|Rock your hips back and forward.');
x('quadreach','Quad Stretch With Reach','warm',1,'Ll','0;178,176;;182,180;178,180@f','2;5,5;205,200;182,180;178,320@f','Stand on one leg and hold the other foot behind you.|Reach your free arm up, then swap.');
x('scorp','Prone Scorpion','warm',1,'La','90;60,60;120,60;270,270;@b','90;60,60;120,60;300,350;270,270@b','Lie face down with your arms wide.|Reach one foot across towards the opposite hand, then swap.');
x('dogpigeon','Down-Dog to Pigeon','warm',1,'Lwl',DOG,'14;160,185;;88,266;268,268@h','Start in a down-dog.|Bring one shin forward into pigeon, push back and swap.');

/* ---------- Stretch ---------- */
x('fig4','Figure Four Stretch','stretch',1,'Lsl','270;70,60;;10,100;350,110@b','270;70,60;;0,100;340,110@b','Lie down and cross one ankle over the other knee.|Draw the leg in until you feel the outer hip.');
x('pigeon','Pigeon Stretch','stretch',1,'Lsl','8;165,185;;88,266;268,268@b','14;160,185;;88,266;268,268@b','Bring one shin forward on the mat.|Lengthen the back leg and settle your hips. Swap to figure four if your knee complains.');
x('hams','Hamstring Stretch','stretch',1,'Lsl','30;110,110;;90,90;70,250@b','42;105,100;;90,90;70,250@b','Sit with one leg long and the other foot in.|Tip forward from your hips.');
x('quad','Quad Stretch','stretch',1,'Lsl','270;300,240;120,100;95,265;90,90@b','270;300,240;120,100;105,268;90,90@b','Lie on your side.|Hold the top ankle and bring your heel towards your hip.');
x('hipflex','Hip Flexor Stretch','stretch',1,'Lsl','0;8,4;;94,180;195,270@f','354;4,0;;88,186;205,270@f','Kneel with one foot forward.|Tuck your hips under, ease forward and reach up.');
x('butterfly','Butterfly Stretch','stretch',1,'LlF','0;160,170;200,190;80,255;280,105@b','6;160,170;200,190;88,262;272,98@b','Sit with the soles of your feet together.|Let your knees drop and fold forward gently.');
x('frogst','Frog Stretch','stretch',1,'Ll','96;170,90;;150,270;@k','98;150,90;;135,270;@k','Come to your forearms with knees wide.|Ease your hips back until you feel your inner thighs.');
x('wide','Wide-Leg Forward Fold','stretch',1,'LlF','0;160,160;200,200;100,100;260,260@b','20;130,130;170,170;100,100;260,260@b','Sit with legs wide.|Walk your hands forward with a long back.');
x('happy','Happy Baby Stretch','stretch',1,'Ll','270;50,40;;20,0;@b','270;50,40;;12,356;@b','Lie down and hold your feet or shins.|Bring your knees towards your armpits and relax your back.');
x('calf','Wall Calf Stretch','stretch',1,'LslV','14;80,60;;150,195;200,200@f','18;78,50;;146,195;202,202@f','Hands on a wall with one leg back.|Press the back heel down.');
x('lizard','Twisted Lizard Stretch','stretch',1,'Lsl','60;180,180;;88,195;252,262@f','64;0,0;180,180;88,195;252,262@g','Step one foot outside your hands.|Turn your chest and reach one arm up.');
x('child','Child\'s Pose','stretch',1,'Lu',CHILD,'98;94,94;;108,270;@k','Sit your hips to your heels.|Reach your arms forward and breathe into your back.');
x('puppy','Puppy Pose','stretch',1,'Lu','122;112,100;;180,270;@k','128;112,100;;180,270;@k','Keep your hips over your knees.|Walk your hands forward and melt your chest down.');
x('crosslat','Cross-Body Lat Stretch','stretch',1,'Lsu','96;95,93;120,100;106,270;@k','98;96,92;120,100;110,270;@k','From child\'s pose, reach one arm across.|Sink your hip to the opposite side.');
x('needle','Thread the Needle','stretch',1,'Lsu','112;215,260;95,90;180,270;@k','116;215,260;95,90;180,270;@k','On hands and knees, slide one arm under.|Rest your shoulder and head on the mat.');
x('chestopen','Kneeling Chest Opener','stretch',1,'Lu','356;205,195;;180,270;@k','350;220,205;;180,270;@k','Kneel tall and clasp your hands behind you.|Lift your chest and draw your shoulders back.');
x('tric','Seated Tricep Stretch','stretch',1,'LsuF','0;10,215;340,60;80,260;280,100@b','4;5,215;340,60;80,260;280,100@b','Sit tall with one elbow pointing up.|Guide it gently with the other hand.');
x('cobra','Cobra Stretch','stretch',1,'Lu','50;205,165;;270,270;@b','42;195,170;;270,270;@b','Lie face down with hands under your shoulders.|Lift your chest gently and keep your hips heavy.');
x('walllat','Wall Lat Stretch','stretch',1,'LuV','78;70,70;;170,180;@f','86;66,66;;172,180;@f','Place your hands on a wall and step back.|Sink your chest between your arms.');
x('suptwist','Supine Twist','stretch',1,'Lsu','270;280,280;80,80;60,150;90,90@b','270;280,280;80,80;75,160;90,90@b','Lie down and draw one knee across your body.|Keep both shoulders heavy.');
x('sidest','Side Stretch','stretch',1,'LsuF','10;5,340;170,175;130,182;215,235@b','20;12,350;170,175;125,182;215,235@b','Kneel with one leg out to the side.|Reach up and over that leg.');
x('spinal','Seated Spinal Twist','stretch',1,'Lsu','0;195,190;120,60;50,160;90,90@b','4;205,195;120,60;50,160;90,90@b','Sit with one foot over the other leg.|Grow tall, then turn towards the raised knee.');
x('dragon','Dragon Stretch','stretch',1,'Lsl','30;150,150;;92,182;215,270@f','24;150,150;;84,190;225,270@f','Take a low lunge with your back knee down.|Sink your hips forward and keep your chest open.');
x('kneechestst','Knee to Chest','stretch',1,'Lsl','270;70,40;;10,120;90,90@b','270;66,36;;345,120;90,90@b','Lie down and hug one knee in.|Keep the other leg long and heavy.');
x('supbutter','Supine Butterfly Stretch','stretch',1,'Ll','270;95,95;;62,142;@b','270;95,95;;70,130;@b','Lie down with the soles of your feet together.|Let your knees fall open and breathe slowly.');
x('banana','Wall Banana Stretch','stretch',1,'LsuV','6;35,50;60,70;178,180;184,180@f','14;40,55;64,74;176,180;186,180@f','Stand side-on to a wall with both hands on it.|Push your hip away to make a long curve.');
x('wrist','Quadruped Wrist Extension','stretch',1,'Lu','76;180,180;;180,270;@h','68;188,182;;188,270;@h','On hands and knees, turn your fingers towards your knees.|Rock back gently.');
x('crossfold','Seated Cross-Legged Forward Fold','stretch',1,'LluF','6;150,160;200,190;78,262;282,98@b','24;120,130;190,170;78,262;282,98@b','Sit with your legs crossed.|Walk your hands forward and relax your neck.');
x('corpse','Corpse Pose','rest',1,'L','270;95,95;;90,90;@b','270;95,95;;90,90;@b','Lie still with your eyes closed.|Breathe in for 4 and out for 6.');
if (typeof module !== 'undefined') module.exports = { EX };
