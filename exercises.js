/* Exercise library.
   x(id, name, slot, level, flags, picture, steps, easier)
   flags: s one side at a time · h hold · j jump · d dumbbells · k kettlebell · c chair, sofa or step
          w loads wrists · n deep knee bend · b loads lower back · l/u/a warm-up and stretch areas: lower, upper, all
   picture: "*1" or "*3" gives the number of positions; the default is 2.
     "@name" is a moving clip of a woman: anim/name.webp, with its positions in img/w-name-1.webp and so on (tools/clips.py, from OpenReps).
     "name" is a set of still pictures of the same woman: img/name-1.webp and so on (tools/figure/, rendered for this app).
   Only add a move that has a picture of that exact move. */
const EX = {};
const x = (id, name, slot, level, flags, picture, steps, easier = '') => {
  const [pic, n] = picture.split('*');
  EX[id] = { id, name, slot, level, flags, pic: pic.replace('@', 'w-'), her: pic[0] === '@', clip: pic[0] === '@' && !/-(top|start)$/.test(pic) ? pic.slice(1) : '', n: +(n || 2), steps: steps.split('|'), easier, has: f => flags.includes(f) };
};

/* ---------- Legs: squats ---------- */
x('squatpause','Dumbbell Squat With Pause','squat',2,'dn','@dumbbell-squat','Hold the dumbbells by your sides.|Lower and pause for 2 seconds at the bottom.|Push the floor away to stand.','Leave the dumbbells down.');
x('sumoslow','Slow Sumo Squat','squat',2,'dn','@plie-dumbbell-squat','Stand wide, holding one dumbbell with both hands.|Take 4 seconds to lower.|Squeeze your inner thighs to stand.','Go only halfway down.');
x('squat15','One-and-a-Half Squats','squat',3,'dn','@dumbbell-squat','Lower all the way down.|Come halfway up, then lower again.|Stand all the way up. That counts as one rep.','Do ordinary squats.');
x('sumopause','Sumo Squat With Pause','squat',3,'dn','@plie-dumbbell-squat','Stand wide, holding one dumbbell with both hands.|Lower and pause for 3 seconds with knees pressed out.|Stand up strongly.','Shorten the pause.');
x('tempo','Slow Squats','squat',1,'n','@bodyweight-squat','Feet hip-width, weight through the whole foot.|Take 3 seconds to sit back and down.|Stand up in 1 second and squeeze your glutes.','Sit back to a chair and stand again.');
x('wallsit','Wall Sit','squat',1,'hn','wall-sit*1','Back flat on the wall, feet a step forward.|Slide down until your knees are close to 90 degrees.|Breathe steadily and keep your heels down.','Sit higher on the wall.');
x('boxsquat','Sit-to-Stand Squats','squat',1,'c','box-squat','Stand in front of a sturdy chair with your arms forward.|Sit back slowly until you just touch the seat.|Press through your heels to stand.','Sit down fully between reps.');
x('dbsquat','Dumbbell Squats','squat',1,'dn','@dumbbell-squat','Hold the dumbbells by your sides.|Sit down between your hips with your chest up.|Push the floor away to stand.','Leave the dumbbells down.');
x('sumo','Dumbbell Sumo Squat','squat',1,'dn','@plie-dumbbell-squat','Stand wide with toes turned out, holding one dumbbell with both hands.|Bend your knees over your toes and lower.|Squeeze your glutes to stand tall.','Go only halfway down.');
x('calf','Calf Raises','squat',1,'','bodyweight-calf-raise','Stand tall with feet hip-width.|Rise onto the balls of your feet and pause.|Lower your heels for 3 seconds.','Hold a wall for balance.');
x('goblet','Kettlebell Goblet Squat','squat',2,'kn','@goblet-squat','Hold the kettlebell by its horns against your chest.|Lower for 3 seconds with elbows inside the knees.|Drive up without letting the bell drift forward.','Use one 3 kg dumbbell.');
x('dbgoblet','Dumbbell Goblet Squat','squat',2,'dn','db-goblet-squat','Hold one dumbbell upright against your chest.|Lower for 3 seconds with your chest lifted.|Stand up strongly.','Go only halfway down.');
x('squatpulse','Squat Pulses','squat',2,'n','squat-pulse','Sit into a squat with your arms forward.|Rise only a few centimetres, then sink again.|Stay low until the time is up.','Stand up after every 5 pulses.');
x('squathold','Squat Hold','squat',2,'hn','@bodyweight-squat-top*1','Sit into a squat with your arms forward.|Keep your heels down and chest lifted.|Hold still and keep breathing.','Sit higher.');
x('frontsquat','Dumbbell Front Squat','squat',2,'dn','dumbbell-front-squat','Rest the dumbbells on your shoulders, elbows forward.|Lower for 3 seconds with a tall chest.|Drive up through your whole foot.','Hold one dumbbell at your chest.');
x('dbcalf','Dumbbell Calf Raises','squat',2,'d','@dumbbell-calf-raise','Hold the dumbbells by your sides.|Rise as high as you can and pause for 2 seconds. A low step or thick book gives more range.|Lower slowly.','Leave the dumbbells down.');
x('slcalf','Single-Leg Calf Raise','squat',2,'sc','single-leg-calf-raise','Hold a counter or chair and lift one foot.|Rise high on the standing foot and pause.|Lower for 3 seconds.','Use both feet.');
x('gobletpause','Goblet Squat With Pause','squat',3,'kn','@goblet-squat','Hold the kettlebell at your chest.|Lower and pause for 3 seconds at the bottom.|Stand up strongly.','Shorten the pause to 1 second.');
x('frontpause','Front Squat With Pause','squat',3,'dn','dumbbell-front-squat','Rest the dumbbells on your shoulders.|Lower and pause for 3 seconds at the bottom.|Stand up without leaning forward.','Skip the pause.');
x('pistol','Partial Pistol Squats','squat',3,'sn','pistol-squat','Stand on one leg with the other reaching forward.|Lower a third to halfway with control. The picture shows the full version.|Press through the whole foot to stand.','Tap down to a chair.');
x('shrimp','Shrimp Squat','squat',3,'sn','shrimp-squat','Stand on one leg and hold the other foot behind you.|Lower the back knee towards the mat as far as you can control.|Push through the front foot to stand.','Rest the back toes on the floor.');

/* ---------- Legs: lunges ---------- */
x('lungehold','Lunge Hold','lunge',2,'shn','@bodyweight-walking-lunge-top*1','Step into a lunge with your hands on your hips.|Lower until both knees are bent.|Hold with your front heel pressed down.','Stay higher.');
x('revpause','Reverse Lunge With Pause','lunge',3,'dn','@dumbbell-rear-lunge','Hold the dumbbells and step back into a lunge.|Pause for 2 seconds at the bottom.|Push up through the front heel and swap legs.','Skip the pause.');
x('bulgpause','Bulgarian Split Squat With Pause','lunge',3,'sdcn','@split-squat','Rest the back foot on a sofa or chair.|Lower and pause for 2 seconds.|Drive up through the front foot.','Leave the dumbbells down.');
x('revlunge','Reverse Lunges','lunge',1,'n','bodyweight-reverse-lunge','Stand tall.|Step one foot back and lower the knee towards the mat.|Push off the front heel to stand, then swap legs.','Take a smaller step.');
x('split','Split Squats','lunge',1,'sn','split-squat','Take a long stance and stay there.|Lower straight down for 2 seconds.|Press up through the front heel.','Hold a wall or chair for balance.');
x('sidelunge','Side Lunges','lunge',1,'s','side-lunge','Stand tall with your hands at your chest.|Step wide and sit your hip back over that foot.|Push off to return to the middle.','Take a smaller step.');
x('stepup','Step-Ups','lunge',1,'sc','step-ups','Put your whole foot on a low, sturdy step.|Press through that heel to stand up.|Lower slowly with the same leg.','Use a lower step.');
x('fwdlunge','Forward Lunges','lunge',2,'n','lunge','Step forward and lower both knees to about 90 degrees.|Keep your chest lifted.|Push back to standing and swap legs.','Do reverse lunges.');
x('walklunge','Walking Lunges','lunge',1,'n','@bodyweight-walking-lunge','Hands on your hips.|Step forward into a lunge.|Bring the back foot through and lunge on the other leg. Turn round when you run out of space.','Lunge on the spot.');
x('cossack','Cossack Squats','lunge',2,'n','cossack-squat','Stand very wide.|Sit into one hip and keep the other leg straight.|Shift across to the other side.','Go only as low as is comfortable.');
x('splithold','Split Squat Hold','lunge',2,'shn','isometric-split-squat*1','Take a long stance with hands on your hips.|Lower halfway and stop.|Hold with your front heel pressed down.','Stay higher.');
x('dbsplit','Dumbbell Split Squat','lunge',2,'sdn','dumbbell-split-squat','Take a long stance with dumbbells by your sides.|Lower straight down for 3 seconds.|Press up through the front heel.','Leave the dumbbells down.');
x('stepbal','Step-Up to Balance','lunge',2,'sc','step-up-to-balance','Step onto a low, sturdy step.|Stand tall and lift the other knee.|Pause for balance, then step down slowly.','Tap the lifted foot on the step.');
x('dbstepup','Dumbbell Step-Ups','lunge',2,'dc','@dumbbell-step-up','Hold the dumbbells and put one foot on a low, sturdy step.|Press through that heel to stand on it.|Step down slowly and swap legs.','Leave the dumbbells down.');
x('dbrevlunge','Dumbbell Reverse Lunge','lunge',1,'dn','@dumbbell-rear-lunge','Hold the dumbbells by your sides.|Step back and lower for 3 seconds.|Push up through the front heel and swap legs.','Leave the dumbbells down.');
x('dblunge','Dumbbell Forward Lunge','lunge',2,'dn','@dumbbell-lunge','Hold the dumbbells by your sides.|Step forward and lower with control.|Push back to standing and swap legs.','Leave the dumbbells down.');
x('bulgarian','Bulgarian Split Squats','lunge',3,'sdcn','@split-squat','Rest the back foot on a sofa or chair.|Lower for 3 seconds.|Drive up through the front foot.','Leave the dumbbells down.');
x('dbstepbal','Dumbbell Step-Up to Balance','lunge',3,'sdc','db-step-up-to-balance','Hold the dumbbells and step onto a low, sturdy step.|Stand tall and lift the other knee.|Pause, then step down slowly.','Leave the dumbbells down.');

/* ---------- Glutes and hamstrings: hinges ---------- */
x('rdlpause','Romanian Deadlift With Pause','hinge',2,'d','@stiff-legged-deadlift','Stand tall with soft knees. For more weight, hold the kettlebell with both hands instead.|Lower the weight down your legs and pause for 2 seconds.|Squeeze your glutes to stand.','Skip the pause.');
x('rdlslow','Slow Romanian Deadlift','hinge',3,'d','@stiff-legged-deadlift','Stand tall with soft knees. For more weight, hold the kettlebell with both hands instead.|Take 5 seconds to lower with a long back.|Stand up in 1 second and squeeze.','Lower for 3 seconds.');
x('kbdl','Kettlebell Deadlift','hinge',1,'k','kettlebell-deadlift','Stand with the kettlebell between your ankles.|Push your hips back with a long spine and lower the bell to the floor.|Stand up by squeezing your glutes.','Raise the bell on a step or thick book.');
x('goodmorning','Good Mornings','hinge',1,'','bodyweight-good-morning','Hands behind your head, soft knees.|Push your hips straight back until you feel your hamstrings.|Squeeze your glutes to stand.','Make the movement smaller.');
x('dbdl','Dumbbell Deadlift','hinge',1,'d','dumbbell-deadlift','Hold the dumbbells in front of your thighs.|Push your hips back and lower them past your knees.|Stand up and squeeze your glutes.','Lower only to your knees.');
x('dbrdl','Romanian Deadlift','hinge',1,'d','@stiff-legged-deadlift','Stand tall with soft knees. For more weight, hold the kettlebell with both hands instead.|Slide the weight down your legs for 3 seconds as your hips go back.|Stop when your hamstrings feel tight, then stand.','Make the movement smaller.');
x('kbsumo','Kettlebell Sumo Deadlift','hinge',2,'k','kettlebell-sumo-deadlift','Take a wide stance with toes slightly out.|Lower the bell to the floor with a flat back.|Push the floor away and stand tall.','Raise the bell on a step or thick book.');
x('kickstand','Kickstand Deadlift','hinge',2,'sd','db-kickstand-deadlift','Set one foot behind you on its toes and hold a dumbbell.|Push your hips back and lower it down your front leg.|Stand up through the front heel.','Bring the feet closer together.');
x('slrdlhold','Single-Leg Balance Hold','hinge',2,'sh','single-leg-rdl-hold*1','Stand on one leg with a soft knee.|Tip forward as the other leg reaches back.|Hold with your hips level.','Keep the back toes on the floor.');
x('slrdld','Dumbbell Single-Leg RDL','hinge',3,'sd','single-leg-romanian-deadlift','Hold the dumbbells and stand on one leg.|Tip forward for 3 seconds as the other leg reaches back.|Pull yourself upright without wobbling.','Keep the back toes on the floor.');
x('warrior3','Warrior Three','hinge',3,'sh','warrior-three*1','Stand on one leg and tip forward.|Reach your arms and back leg away from each other.|Hold one long line.','Rest your hands on a chair.');

/* ---------- Glutes: bridges ---------- */
x('kbbridge','Weighted Glute Bridge','bridge',2,'k','@glute-bridge','Rest the kettlebell on your hips with a towel under it, and hold it there. The clip shows the move without the weight.|Lift your hips and hold for 2 seconds.|Lower for 3 seconds.','Use a dumbbell.');
x('slbridgeslow','Slow Single-Leg Bridge','bridge',3,'s','@single-leg-glute-bridge','Extend one leg with your thighs level.|Lift your hips in 1 second.|Take 5 seconds to lower.','Rest the free foot on the floor.');
x('bridge','Glute Bridges','bridge',1,'','@glute-bridge','Lie with your heels close to your hips.|Press through your heels and lift your hips.|Squeeze for 1 second and lower slowly.','Lift only as high as is comfortable.');
x('bridgehold','Glute Bridge Hold','bridge',1,'h','@glute-bridge-top*1','Lift your hips until your body is straight from shoulders to knees.|Squeeze your glutes.|Hold without arching your back.','Lower your hips a little.');
x('tablepulse','Tabletop Hip Lifts','bridge',1,'w','reverse-tabletop-hip-pulses','Sit with your hands behind you and feet flat.|Lift your hips until your body is level.|Lower without sitting down.','Do glute bridges.');
x('bridgepause','Glute Bridge With Pause','bridge',2,'','@glute-bridge','Press through your heels and lift your hips.|Hold for 3 seconds at the top.|Lower for 3 seconds.','Shorten the pause.');
x('slbridge','Single Leg Glute Bridges','bridge',2,'s','@single-leg-glute-bridge','Extend one leg with your thighs level.|Press through the other heel to lift.|Keep your hips level and lower slowly.','Rest the free foot on the floor.');
x('slbridgehold','Single-Leg Bridge Hold','bridge',2,'sh','@single-leg-glute-bridge-top*1','Lift into a bridge and extend one leg.|Keep both hips at the same height.|Hold and keep breathing.','Keep both feet down.');
x('dbthrust','Dumbbell Hip Thrust','bridge',2,'dc','dumbbell-hip-thrust','Rest your upper back on a firm sofa edge, dumbbell on your hips.|Press through your heels until your hips are level.|Squeeze, then lower for 3 seconds.','Leave the dumbbell down.');
x('kbthrust','Kettlebell Hip Thrust','bridge',2,'kc','kettlebell-hip-thrust','Rest your upper back on a firm sofa edge, kettlebell on your hips with a towel under it.|Press through your heels until your hips are level.|Squeeze, then lower for 3 seconds.','Use a dumbbell.');
x('slthrust','Single-Leg Hip Thrust','bridge',3,'sc','single-leg-hip-thrust','Rest your upper back on a firm sofa edge and lift one foot.|Press through the other heel until your hips are level.|Lower for 3 seconds.','Use both feet.');
x('slbridgepause','Single-Leg Bridge With Pause','bridge',3,'s','@single-leg-glute-bridge','Extend one leg with your thighs level.|Lift and hold for 3 seconds at the top.|Lower for 3 seconds.','Skip the pause.');

/* ---------- Hips and inner thighs ---------- */
x('kickpulse','Donkey Kick Pulses','sidehip',2,'sw','@glute-kickback','Press one foot up to the ceiling with the knee bent.|Pulse up in small movements near the top.|Keep your back still.','Take a break every 10 pulses.');
x('sumopulse','Sumo Squat Pulses','sidehip',2,'dn','@plie-dumbbell-squat','Drop into a wide squat, holding one dumbbell.|Pulse a few centimetres up and down near the bottom.|Press your knees out to work your inner thighs.','Stand up every 5 pulses.');
x('sumoeasy','Inner Thigh Squats','sidehip',1,'dn','@plie-dumbbell-squat','Stand very wide with toes turned out, holding one dumbbell.|Lower halfway.|Squeeze your inner thighs together as you stand.','Leave the dumbbell down.');
x('copenplank','Copenhagen Plank','sidehip',3,'shwc','@copenhagen-plank*1','Set a side plank with your top foot on a sturdy chair or sofa.|Press that foot down and lift your bottom leg to meet it.|Hold with your hips high.','Rest your top knee, not your foot, on the seat.');
x('abduct','Side Lying Abduction','sidehip',1,'s','side-lying-hip-abduction','Lie on your side in one long line.|Lift the top leg with toes facing forward.|Lower slowly without resting it.','Bend the bottom knee.');
x('adduct','Adductor Lifts','sidehip',1,'s','side-lying-hip-adduction','Lie on your side with the top foot in front.|Lift the straight bottom leg.|Pause, then lower with control.','Make the lift smaller.');
x('hydrant','Fire Hydrants','sidehip',1,'sw','fire-hydrant','Start on hands and knees.|Lift one bent knee out to the side.|Keep your weight even and lower slowly.','Rest on your forearms.');
x('kickbackg','Donkey Kicks','sidehip',1,'sw','@glute-kickback','Start on hands and knees.|Press one foot up to the ceiling with the knee bent.|Squeeze your glute and lower slowly.','Rest on your forearms.');
x('clam','Clamshells','sidehip',1,'s','clamshells','Lie on your side with knees bent and feet together.|Open the top knee like a shell.|Close it slowly without rolling back.','Make the movement smaller.');
x('standabd','Standing Leg Lifts','sidehip',1,'s','standing-hip-abduction','Stand tall with hands on your hips.|Lift one straight leg out to the side.|Lower it slowly without leaning.','Hold a wall.');
x('abducthold','Side Lying Leg Hold','sidehip',2,'sh','side-lying-hip-abduction-hold*1','Lie on your side in one long line.|Lift the top leg to hip height.|Hold with your toes facing forward.','Bend the bottom knee.');
x('kickhold','Donkey Kick Hold','sidehip',2,'shw','@glute-kickback-top*1','Start on hands and knees.|Press one foot up to the ceiling.|Hold and squeeze your glute.','Rest on your forearms.');
x('sidekick','Kneeling Side Kicks','sidehip',2,'sw','pilates-kneeling-side-kick','Kneel and lean onto one hand with the other leg long.|Lift the leg to hip height.|Lower it with control and keep your chest open.','Do it lying on your side.');
x('plankabd','Side Plank Leg Lift','sidehip',3,'s','side-plank-leg-lift','Set a side plank on your elbow.|Lift the top leg without dropping your hips.|Lower slowly.','Bend the bottom knee and rest it on the mat.');
x('copen','Short Lever Copenhagen','sidehip',3,'sc','bent-knee-copenhagen-raises','Lie side-on with your top knee on a chair seat.|Press the knee down and lift your hips.|Lower slowly.','Keep the bottom foot on the floor.');

/* ---------- Chest: push-up ladder, levels 1 to 5 ---------- */
x('counter','Counter Push-Ups','push',1,'c','@incline-push-up','Hands on a kitchen counter, body in one line. The clip shows a lower surface.|Lower your chest to the edge for 3 seconds.|Push away and keep your ribs down.','Use a wall.');
x('counterpause','Counter Push-Ups With Pause','push',1,'c','@incline-push-up','Hands on a kitchen counter, body in one line. The clip shows a lower surface.|Lower and hold for 2 seconds near the edge.|Push away strongly.','Skip the pause.');
x('chairpush','Table Push-Ups','push',2,'c','@incline-push-up','Hands on the edge of a sturdy table, or a chair back pushed against a wall.|Lower for 3 seconds in one line.|Push the edge away.','Go back to the counter.');
x('chairpause','Slow Table Push-Ups','push',2,'c','@incline-push-up','Hands on the edge of a sturdy table, or a chair back pushed against a wall.|Take 5 seconds to lower.|Push up in one piece.','Go back to the counter.');
x('wallpush','Wall Push-Ups','push',1,'','wall-push-ups','Hands on a wall at chest height, body in one line.|Lower your chest to the wall for 3 seconds.|Push away and keep your ribs down.','Stand closer to the wall.');
x('wallpause','Wall Push-Ups With Pause','push',1,'','wall-push-ups','Hands on a wall at chest height, feet a step back.|Lower and hold for 2 seconds near the wall.|Push away strongly.','Skip the pause.');
x('kneepush','Knee Push-Ups','push',2,'w','knee-push-ups','Hands a little wider than shoulders, knees down.|Lower in one line from knees to head.|Push the floor away.','Go back to the wall.');
x('kneepause','Knee Push-Ups With Pause','push',2,'w','knee-push-ups','Set up on your knees with a straight body.|Lower and hold for 2 seconds near the mat.|Push up in one piece.','Skip the pause.');
x('sofapush','Sofa Push-Ups','push',3,'c','@incline-push-up','Hands on a firm sofa seat or a sturdy chair against a wall.|Lower for 3 seconds with elbows at 45 degrees.|Push up without letting your hips sag. The lower your hands, the harder it is.','Use a higher surface.');
x('sofapause','Sofa Push-Ups With Pause','push',3,'c','@incline-push-up','Hands on a firm sofa seat or a sturdy chair against a wall.|Hold for 2 seconds at the bottom.|Push up in one straight line.','Use a higher surface.');
x('negpush','Slow-Lowering Push-Ups','push',4,'w','@push-ups','Start in a full plank on your toes.|Lower for 5 seconds to the mat.|Drop your knees and push back up.','Lower from your knees.');
x('walkpush','Walkout to Push-Up','push',4,'w','walkout-push-up*3','Fold forward and put your hands on the floor.|Walk your hands out to a plank and do one push-up, on knees if you need to.|Walk your hands back and stand.','Skip the push-up.');
x('fullpush','Full Push-Ups','push',5,'w','@push-ups','Set a strong plank on your toes.|Lower until your elbows reach about 90 degrees.|Push up and keep your body in one line.','Switch to knees when your form slips.');
x('widepush','Wide Push-Ups','push',5,'w','@push-ups-wide','Set a plank with your hands wider than your shoulders.|Lower with control.|Push up and keep your hips level.','Do them from your knees.');
x('closepush','Close-Grip Push-Ups','push',5,'w','@push-ups-close-grip','Set a plank with your hands under your chest.|Lower with your elbows close to your ribs.|Push up strongly.','Do them from your knees.');
x('raisepush','Feet-Raised Push-Ups','push',5,'wc','@push-ups-feet-elevated','Hands on the floor, feet on a firm sofa or low step.|Lower with your body in one line.|Push up without sagging.','Do full push-ups.');
x('sidepush','Side-to-Side Push-Ups','push',5,'w','@side-to-side-push-up','Set a plank with your hands wide.|Lower towards one hand.|Push up and lower towards the other.','Do wide push-ups.');

/* ---------- Chest: dumbbells ---------- */
x('floorpress','Dumbbell Floor Press','chest',1,'d','@dumbbell-floor-press','Lie with knees bent and the dumbbells over your chest.|Lower for 4 seconds until your elbows touch the floor.|Press back up.','Press one arm at a time.');
x('svend','Dumbbell Squeeze Press','chest',1,'d','db-svend-press','Stand and press the dumbbells hard together at your chest.|Keep squeezing as you push them forward.|Bring them back slowly.','Use one dumbbell.');
x('fly','Dumbbell Fly','chest',2,'d','@dumbbell-flyes','Lie on your back. The floor is fine; the picture shows a bench.|Open your arms wide for 4 seconds with soft elbows.|Bring them together as if hugging a tree.','Open only halfway.');
x('floorpause','Floor Press With Pause','chest',2,'d','@dumbbell-floor-press','Lower the dumbbells for 3 seconds.|Rest your elbows on the floor for 2 seconds.|Press up strongly.','Skip the pause.');
x('pullover','Dumbbell Pullover','chest',2,'d','@dumbbell-pullover','Lie on your back. The floor is fine; the picture shows a bench.|Hold one dumbbell over your chest with both hands.|Lower it behind your head as far as is comfortable, then pull it back.','Make the movement smaller.');
x('svendpause','Squeeze Press Hold','chest',2,'d','db-svend-press','Press the dumbbells hard together at your chest.|Push them forward and hold for 3 seconds.|Bring them back without losing the squeeze.','Shorten the hold.');
x('oneandhalf','One-and-a-Half Press','chest',3,'d','@dumbbell-floor-press','Lower fully to the floor.|Press halfway up, then lower again.|Press all the way up. That counts as one rep.','Do ordinary floor presses.');
x('slowfly','Slow Fly With Pause','chest',3,'d','@dumbbell-flyes','Lie on your back. The floor is fine; the picture shows a bench.|Open your arms for 5 seconds and pause.|Squeeze your chest to close them.','Do the ordinary fly.');

/* ---------- Shoulders ---------- */
x('presspause','Shoulder Press With Pause','shoulder',3,'d','@standing-dumbbell-press','Press the dumbbells overhead.|Lower halfway and hold for 3 seconds.|Finish lowering slowly.','Skip the pause.');
x('scappause','Angled Raise With Pause','shoulder',3,'d','@dumbbell-scaption','Stand tall with your thumbs pointing up.|Raise your arms between front and side and hold for 2 seconds.|Lower for 4 seconds.','Skip the pause.');
x('press','Dumbbell Shoulder Press','shoulder',1,'d','@standing-dumbbell-press','Stand tall with dumbbells at your shoulders.|Press up without arching your back.|Lower for 3 seconds.','Sit on a chair.');
x('palms','Palms-In Shoulder Press','shoulder',1,'d','@palms-in-dumbbell-press','Hold the dumbbells at your shoulders with palms facing each other.|Press up without arching your back.|Lower for 3 seconds.','Sit on a chair.');
x('lateral','Lateral Raise','shoulder',1,'d','@side-lateral-raise','Stand with soft elbows.|Raise your arms to shoulder height.|Lower for 3 seconds.','Bend your elbows more.');
x('front','Front Raise','shoulder',1,'d','@front-dumbbell-raise','Hold the dumbbells in front of your thighs.|Raise your arms to shoulder height.|Lower for 3 seconds without leaning back.','Use one arm at a time.');
x('onepress','Single-Arm Shoulder Press','shoulder',1,'sd','one-arm-dumbbell-shoulder-press','Hold one dumbbell at your shoulder.|Press it up with your ribs down.|Lower for 3 seconds without leaning.','Hold a chair with the free hand.');
x('arnold','Rotating Shoulder Press','shoulder',2,'dc','@arnold-press','Sit tall and start with palms facing you.|Turn your palms forward as you press up.|Reverse it slowly.','Do an ordinary shoulder press.');
x('seatlat','Seated Lateral Raise','shoulder',2,'dc','@seated-side-lateral-raise','Sit tall on a sturdy chair.|Raise your arms to shoulder height without swinging.|Lower for 4 seconds.','Bend your elbows more.');
x('altfront','Alternating Front Raise','shoulder',2,'d','@alternate-dumbbell-front-raise','Hold the dumbbells in front of your thighs.|Raise one arm to shoulder height.|Lower for 3 seconds and swap.','Leave the dumbbells down.');
x('scaption','Angled Raise','shoulder',2,'d','@dumbbell-scaption','Stand tall with your thumbs pointing up.|Raise your arms halfway between front and side.|Lower for 3 seconds.','Bend your elbows more.');
x('pushpress','Push Press','shoulder',2,'d','dumbbell-push-press','Hold the dumbbells at your shoulders.|Dip your knees a little, then drive the weights up.|Lower for 4 seconds.','Do an ordinary shoulder press.');
x('dogplank','Down Dog to Plank','shoulder',2,'w','downward-dog-to-plank','Push your hips up and back into an upside-down V.|Shift forward until your shoulders are over your hands.|Push back again.','Bend your knees.');
x('cleanpress','Clean and Press','shoulder',3,'d','dumbbell-clean-and-press','Start with the dumbbells by your sides.|Pull them to your shoulders in one smooth move.|Press overhead, then reverse slowly.','Do it in two separate steps.');
x('pike','Pike Push-Ups','shoulder',3,'w','pike-push-ups','Lift your hips into an upside-down V.|Bend your elbows and lower your head towards the mat.|Push the floor away.','Keep the range small.');
x('latpause','Lateral Raise With Pause','shoulder',3,'d','@side-lateral-raise','Raise your arms to shoulder height.|Hold for 2 seconds.|Lower for 4 seconds.','Skip the pause.');

/* ---------- Triceps ---------- */
x('seatpress','Slow Overhead Extension','tri',2,'d','@standing-dumbbell-triceps-extension','Hold the weight overhead with both hands.|Take 4 seconds to lower it behind your head.|Straighten without flaring your elbows.','Sit on a chair.');
x('kickback','Tricep Kickbacks','tri',1,'d','@tricep-dumbbell-kickback','Hinge forward with elbows high by your ribs.|Straighten your arms behind you.|Squeeze for 1 second and return slowly.','Do one arm at a time.');
x('ohtri','Overhead Tricep Extension','tri',1,'d','@standing-dumbbell-triceps-extension','Hold the weight overhead with both hands.|Bend your elbows to lower it behind your head.|Straighten without flaring your elbows.','Sit on a chair.');
x('crabdip','Crab Dips','tri',1,'w','crab-dips','Sit with hands behind you and lift your hips.|Bend your elbows to lower a little.|Straighten your arms.','Rest your hips between reps.');
x('onetri','Single-Arm Tricep Extension','tri',2,'sd','single-arm-dumbbell-overhead-tricep-extension','Hold one dumbbell behind your head, elbow up.|Straighten your arm to the ceiling.|Lower for 3 seconds.','Support the elbow with your other hand.');
x('seattri','Seated Tricep Extension','tri',2,'dc','seated-dumbbell-tricep-extension','Sit tall and hold one dumbbell overhead.|Lower it behind your head for 3 seconds.|Straighten your arms.','Make the movement smaller.');
x('skull','Lying Tricep Extension','tri',2,'d','@lying-dumbbell-triceps-extension','Lie on your back. The floor is fine; the picture shows a bench.|Bend only your elbows and lower towards your temples.|Straighten slowly.','Use one dumbbell with both hands.');
x('chairdip','Chair Dips','tri',3,'wc','@bench-dips','Hands on the edge of a sturdy chair against a wall.|Bend your elbows straight back and lower a little.|Push up. Stop if your shoulders pinch.','Bend your knees.');
x('longdip','Straight-Leg Dips','tri',3,'w','reverse-plank-dips','Sit with hands behind you, legs long, hips lifted.|Bend your elbows to lower.|Straighten your arms.','Bend your knees.');
x('kickpause','Tricep Kickback With Pause','tri',3,'d','@tricep-dumbbell-kickback','Hinge forward and straighten your arms behind you.|Hold for 3 seconds.|Bend slowly and keep your neck long.','Shorten the hold.');

/* ---------- Biceps ---------- */
x('curl','Bicep Curls','bi',1,'d','@dumbbell-curl','Stand tall with elbows by your sides.|Curl up with palms facing up.|Lower for 3 seconds.','Swap arms each rep.');
x('hammer','Hammer Curls','bi',1,'d','@hammer-curl','Hold the dumbbells with palms facing in.|Curl up without swinging.|Lower for 3 seconds.','Swap arms each rep.');
x('onehammer','Single-Arm Hammer Curl','bi',1,'sd','single-arm-hammer-curl','Hold one dumbbell with your palm facing in.|Curl up without leaning.|Lower for 3 seconds.','Make the movement smaller.');
x('altcurl','Alternating Bicep Curls','bi',1,'d','@alternate-dumbbell-curl','Stand tall with elbows by your sides.|Curl one arm at a time.|Lower for 3 seconds before you swap.','Make the movement smaller.');
x('curlpress','Curl to Press','bi',2,'d','curl-to-press*3','Curl the dumbbells to your shoulders.|Press them overhead.|Reverse the path slowly.','Leave out the press.');
x('crosscurl','Cross-Body Hammer Curl','bi',2,'d','@cross-body-hammer-curl','Hold the dumbbells with palms facing in.|Curl one across to the opposite shoulder.|Lower slowly and swap arms.','Do ordinary hammer curls.');
x('revcurl','Reverse Curls','bi',2,'d','@dumbbell-reverse-curl','Hold the dumbbells with palms facing back.|Curl up with your knuckles leading.|Lower for 3 seconds.','Swap arms each rep.');
x('conc','Concentration Curl','bi',2,'sdc','@concentration-curl','Sit with your elbow against your inner thigh.|Curl up without moving your upper arm.|Lower for 3 seconds.','Make the movement smaller.');
x('seatcurl','Seated Bicep Curls','bi',2,'dc','@seated-dumbbell-curl','Sit tall on a sturdy chair.|Curl both dumbbells without leaning back.|Lower for 4 seconds.','Swap arms each rep.');
x('curlpause','Bicep Curls With Pause','bi',3,'d','@dumbbell-curl','Curl halfway up and hold for 2 seconds.|Finish the curl.|Lower for 4 seconds.','Skip the pause.');
x('hampause','Slow Hammer Curls','bi',3,'d','@hammer-curl','Curl up for 3 seconds with palms facing in.|Pause at the top.|Lower for 5 seconds.','Do ordinary hammer curls.');
x('altham','Slow Alternating Hammer Curls','bi',3,'d','@alternate-hammer-curl','Hold the dumbbells with palms facing in.|Curl one arm for 2 seconds.|Lower for 4 seconds before you swap.','Do ordinary hammer curls.');

/* ---------- Back: pulls ---------- */
x('dbrow','Bent-Over Dumbbell Row','pull',1,'d','@bent-over-dumbbell-row','Hinge forward with a long back.|Pull your elbows to your hips and squeeze for 2 seconds.|Lower for 3 seconds.','Rest one hand on a chair.');
x('revfly','Reverse Fly','pull',1,'d','@reverse-flyes','Hinge forward with soft elbows.|Open your arms wide to shoulder height.|Squeeze your shoulder blades and lower slowly.','Leave the dumbbells down.');
x('shrug','Shoulder Shrugs','pull',1,'d','@dumbbell-shrug','Stand tall with the dumbbells by your sides.|Lift your shoulders towards your ears and pause.|Lower them slowly.','Leave the dumbbells down.');
x('armrow','Single-Arm Dumbbell Row','pull',2,'sdc','@one-arm-dumbbell-row','Rest one hand and knee on a sofa or firm chair.|Pull the dumbbell towards your hip.|Lower for 3 seconds without twisting.','Make the movement smaller.');
x('facepull','Dumbbell Face Pull','pull',2,'d','dumbbell-face-pull','Hinge forward with a long back.|Pull the dumbbells towards your face with elbows high.|Squeeze and lower slowly.','Leave the dumbbells down.');
x('rearseat','Seated Rear Raise','pull',2,'dc','@seated-bent-over-rear-delt-raise','Sit on the edge of a chair and lean forward with a long back.|Open your arms wide to shoulder height.|Lower for 3 seconds.','Leave the dumbbells down.');
x('rowpause','Bent-Over Row With Pause','pull',2,'d','@bent-over-dumbbell-row','Hinge forward with a long back.|Row and hold for 3 seconds at the top.|Lower for 3 seconds.','Shorten the pause.');
x('armrowpause','Single-Arm Row With Pause','pull',3,'sdc','@one-arm-dumbbell-row','Rest one hand and knee on a sofa or firm chair.|Row and hold for 3 seconds at the top.|Lower for 3 seconds.','Skip the pause.');
x('plankrow','High Plank Rows','pull',3,'dw','@dumbbell-renegade-row','Hold a high plank on the dumbbells with wide feet.|Row one elbow up without twisting.|Lower and swap.','Drop your knees.');
x('flypause','Reverse Fly With Pause','pull',3,'d','@reverse-flyes','Hinge forward with soft elbows.|Open your arms and hold for 3 seconds.|Lower for 3 seconds.','Skip the pause.');

/* ---------- Back: floor ---------- */
x('superhold','Superman Hold','prone',3,'hb','@superman-top*1','Lie face down with arms forward.|Lift your chest, arms and legs.|Hold, look at the mat and keep breathing.','Keep your feet down.');
x('birdslow','Slow Bird Dog','prone',3,'sw','@bird-dog','Reach the opposite arm and leg away for 3 seconds.|Hold for 3 seconds.|Return without touching the mat with your knee.','Rest your knee between reps.');
x('superman','Superman','prone',1,'b','@superman','Lie face down with arms forward.|Lift your chest, arms and legs a little.|Pause, then lower slowly and look at the mat.','Keep your feet down.');
x('birddog','Bird Dog','prone',1,'sw','@bird-dog','Start on hands and knees.|Reach the opposite arm and leg away.|Return slowly and keep your hips level.','Move only the leg.');
x('sphinx','Sphinx Hold','prone',1,'h','sphinx-pose*1','Lie face down and prop yourself on your forearms.|Draw your shoulders down and lift your chest.|Hold gently and breathe.','Slide your elbows further forward.');
x('superpause','Superman With Pause','prone',2,'b','@superman','Lie face down with arms forward.|Lift and hold for 3 seconds.|Lower for 3 seconds.','Keep your feet down.');
x('birdhold','Bird Dog Hold','prone',2,'shw','@bird-dog-top*1','Start on hands and knees.|Reach the opposite arm and leg away.|Hold with level hips.','Reach only the leg.');
x('locust','Locust Hold','prone',2,'hb','locust-pose*1','Lie face down with arms by your sides.|Lift your chest, arms and legs.|Hold and keep your neck long.','Keep your feet down.');
x('dogup','Down Dog to Up Dog','prone',2,'wb','downward-dog-to-upward-dog','Start in an upside-down V.|Move forward and lift your chest with your hips low.|Push back again.','Rest your knees on the mat.');
x('revplank','Reverse Plank','prone',3,'hw','reverse-plank*1','Sit with hands behind your hips.|Lift your hips into a straight line.|Open your chest and hold.','Bend your knees into a tabletop.');
x('revlift','Reverse Plank Leg-Lifts','prone',3,'w','pilates-leg-pull-back','Hold a reverse plank.|Lift one straight leg without dropping your hips.|Lower and swap.','Hold without the leg lift.');

/* ---------- Core: planks ---------- */
x('raisedhigh','Raised High Plank','plank',1,'hc','@incline-push-up-start*1','Hands on a firm sofa seat or sturdy chair.|Step back until your body is one line.|Hold and squeeze your glutes.','Use a higher surface.');
x('stepplank','Slow Plank Knee Drives','plank',3,'w','@mountain-climber','Hold a high plank.|Draw one knee to your chest and hold for 2 seconds.|Step back quietly and swap.','Put your hands on a chair.');
x('eplank','Elbow Plank','plank',1,'h','@plank*1','Elbows under your shoulders.|Squeeze your glutes and pull your ribs down.|Stop when your hips start to sag.','Rest your knees on the mat.');
x('raisedplank','Raised Elbow Plank','plank',1,'hc','incline-plank-hold*1','Forearms on a sturdy, stable surface.|Step back until your body is one line.|Hold and keep breathing.','Use a higher surface.');
x('highplank','High Plank','plank',1,'hw','@push-ups-start*1','Hands under your shoulders, arms straight.|Push the floor away and squeeze your glutes.|Hold one line from head to heels.','Rest your knees on the mat.');
x('bearhold','Bear Hold','plank',1,'hw','bear-plank-hold*1','Start on hands and knees.|Lift your knees a few centimetres.|Hold with a flat back.','Rest your knees every few seconds.');
x('sideplank','Side Plank','plank',2,'shw','@side-plank*1','Stack your shoulder over your hand.|Lift your hips into a straight line.|Reach the top arm up and hold.','Rest on your elbow and bottom knee.');
x('dogknee','Down Dog Knee Tucks','plank',2,'w','downward-dog-knee-tuck','Start in an upside-down V.|Draw one knee towards your chest.|Step back and swap.','Bend both knees.');
x('kneetuck','Plank Knee Tucks','plank',2,'w','@mountain-climber','Hold a high plank.|Draw one knee slowly to your chest.|Step back quietly and swap.','Put your hands on a chair.');
x('legpull','Plank Leg Lifts','plank',3,'w','pilates-leg-pull-front','Hold a high plank.|Lift one straight leg without moving your hips.|Lower and swap.','Rest on your forearms.');
x('onearmplank','Single-Arm Plank','plank',3,'shw','single-arm-plank*1','Hold a high plank with wide feet.|Put one hand on your lower back.|Hold without twisting.','Drop your knees.');

/* ---------- Core: front ---------- */
x('bugslow','Slow Dead Bug','flex',2,'','@dead-bug','Lie with arms up and knees over your hips.|Take 4 seconds to lower the opposite arm and leg.|Pause just off the mat, then swap.','Move only your legs.');
x('legslow','Slow Leg Raises','flex',3,'','@lying-leg-raise','Lift both legs to the ceiling.|Take 5 seconds to lower them.|Stop before your lower back lifts.','Bend your knees.');
x('revpausec','Reverse Crunch With Pause','flex',3,'','@reverse-crunch','Lie with knees over your hips.|Curl your hips up and pause for 2 seconds.|Lower for 4 seconds.','Skip the pause.');
x('deadbug','Dead Bug','flex',1,'','@dead-bug','Lie with arms up and knees over your hips.|Lower the opposite arm and leg.|Keep your lower back pressed down, then swap.','Move only your legs.');
x('crunch','Crunches','flex',1,'','@crunches','Lie with knees bent and hands behind your head.|Breathe out and lift your shoulders off the mat.|Lower slowly without pulling your neck.','Cross your arms on your chest.');
x('revcrunch','Reverse Crunch','flex',1,'','@reverse-crunch','Lie with knees over your hips.|Curl your hips off the mat.|Lower for 3 seconds.','Make the lift smaller.');
x('legraise','Leg Raises','flex',2,'','@lying-leg-raise','Lie flat with your lower back pressed down.|Lift both legs to the ceiling.|Lower only as far as your back stays down.','Bend your knees.');
x('situp','Sit-Ups','flex',2,'b','@sit-up','Lie with knees bent and arms crossed.|Curl up one bone at a time.|Lower for 3 seconds.','Do crunches.');
x('flutter','Flutter Kicks','flex',2,'','flutter-kicks','Lie back with your lower back pressed down.|Lift both legs a little and make small, quick kicks.|Keep your neck relaxed.','Lift your legs higher.');
x('sixinch','Low Leg Hold','flex',2,'h','six-inch-hold*1','Lie back with your lower back pressed down.|Lift both heels a little off the mat.|Hold and keep breathing.','Lift your legs higher.');
x('boat','Boat Hold','flex',2,'hb','boat-pose*1','Sit and lean back with a long spine.|Lift your shins to level and reach your arms forward.|Hold with your chest lifted.','Hold behind your thighs.');
x('cocoon','Tuck and Stretch','flex',2,'','cocoons','Lie back and tuck your knees in to your chest.|Stretch your legs away without touching the floor.|Tuck in again.','Keep your legs higher.');
x('vup','V-Ups','flex',3,'b','@jackknife-sit-up','Lie long with arms overhead.|Lift your arms and legs to meet in the middle.|Lower slowly.','Bend your knees as you lift.');
x('hollow','Hollow Hold','flex',3,'h','hollow-body-hold*1','Lie back with your lower back pressed down.|Lift your shoulders and legs, arms by your ears.|Hold and keep breathing.','Bend your knees.');
x('vsit','V-Sit Hold','flex',3,'hb','v-sit*1','Sit, lean back and lift straight legs.|Reach your arms towards your feet.|Hold with your chest open.','Bend your knees.');

/* ---------- Core: sides ---------- */
x('dbtwist','Dumbbell Twist','oblique',2,'d','@russian-twist','Sit, lean back slightly and hold one dumbbell at your chest. The clip shows it without the weight.|Turn your chest to one side.|Turn to the other side with control.','Leave the dumbbell down.');
x('bikeslow','Slow Bicycle Crunches','oblique',3,'','@air-bike','Bring one knee in and turn the opposite elbow to it.|Hold for 2 seconds on each side.|Keep the other leg low.','Keep your feet higher.');
x('bendslow','Slow Side Bends','oblique',3,'sd','@dumbbell-side-bend','Hold both dumbbells in one hand by your side.|Take 4 seconds to slide them down your leg.|Pull yourself upright with your waist.','Use one dumbbell.');
x('seattwist','Seated Twist','oblique',1,'','@russian-twist','Sit with your feet down and lean back slightly.|Turn your chest to one side.|Turn to the other side with control.','Sit up taller.');
x('heeltap','Heel Taps','oblique',1,'','heel-touches','Lie with knees bent and shoulders lifted.|Reach one hand to the same heel.|Swap sides without lifting higher.','Rest your head between reps.');
x('crosscrunch','Cross-Body Crunch','oblique',1,'','cross-body-crunch','Lie with knees bent and hands behind your head.|Bring one elbow towards the opposite knee.|Lower and swap.','Keep both feet down.');
x('sidebend','Dumbbell Side Bends','oblique',1,'sd','@dumbbell-side-bend','Stand tall with one dumbbell by your side.|Slide it down your leg.|Pull yourself upright with your waist.','Leave the dumbbells down.');
x('bicycle','Bicycle Crunches','oblique',2,'','@air-bike','Lie with hands behind your head.|Bring one knee in and turn the opposite elbow to it.|Swap slowly in a pedalling motion.','Keep your feet higher.');
x('wipers','Windshield Wipers','oblique',2,'','supine-windshield-wipers','Lie with arms wide and legs up.|Lower both legs to one side as far as you can control.|Return and swap.','Bend your knees.');
x('sidebendp','Side Plank Lifts','oblique',3,'sw','pilates-side-bend','Sit on one hip with your hand down.|Press up into a side plank and sweep the arm over.|Lower with control.','Keep the bottom knee down.');
x('windmill','Dumbbell Windmill','oblique',3,'sd','dumbbell-windmill','Hold one dumbbell overhead with feet wide.|Look at it and slide the other hand down your leg.|Stand up slowly.','Do it without the dumbbell.');

/* ---------- Cardio ---------- */
x('speedsquat','Speed Squats','cardio',1,'n','@bodyweight-squat','Stand hip-width with arms forward.|Squat to a comfortable depth.|Stand up fast and go straight into the next one. No jumping.','Go only halfway down.');
x('stepclimb','Step Climbers','cardio',1,'w','@mountain-climber','Hold a high plank.|Step one knee in, then the other, at a steady pace.|Keep your hips low.','Put your hands on a chair.');
x('toewalk','Fast Toe Walk','cardio',1,'','@toe-walk','Rise onto your toes.|Walk around the room with quick, small steps.|Stay tall and swing your arms.','Walk with flat feet.');
x('quicktwist','Quick Twists','cardio',1,'','@russian-twist','Sit with your feet down and lean back slightly.|Turn from side to side quickly.|Keep your chest open.','Go slower.');
x('fastlunge','Quick Lunges','cardio',2,'n','@bodyweight-walking-lunge','Hands on your hips.|Step into a small lunge and straight into the next one.|Keep a quick, steady rhythm.','Take smaller steps.');
x('quickbike','Quick Bicycles','cardio',2,'','@air-bike','Lie with hands behind your head.|Pedal your legs quickly and turn towards each knee.|Keep breathing.','Keep your head down and only pedal.');
x('faststepup','Fast Step-Ups','cardio',2,'c','@dumbbell-step-up','Use a low, sturdy step, without the dumbbells.|Step up and down at a quick, steady pace.|Swap the leading foot halfway.','Use a lower step.');
x('sprintclimb','Climber Sprints','cardio',3,'w','@mountain-climber','Hold a high plank.|Go as fast as you can for 10 seconds.|Go slowly for 10 seconds, then repeat.','Keep one steady pace.');
x('squatsprint','Squat Sprints','cardio',3,'n','@bodyweight-squat','Do 10 fast squats.|Hold the bottom for 5 seconds.|Repeat until the time is up.','Skip the hold.');
x('stepjack','Step-Out Jacks','cardio',1,'','jumping-jacks','Stand tall.|Step one foot wide as your arms go overhead.|Step in and swap feet quickly. No jumping.','Raise your arms only to shoulder height.');
x('kneemarch','High-Knee March','cardio',1,'','high-knees-switch','Lift one knee to hip height.|Drive the opposite arm forward.|March quickly and stay tall.','March lower.');
x('squatreach','Squat and Reach','cardio',1,'n','squat-reach','Sit into a squat.|Stand up fast and reach both arms overhead.|Flow into the next one.','Make the squat smaller.');
x('punchup','Overhead Punches','cardio',1,'','bodyweight-overhead-press','Stand with fists at your shoulders.|Punch both arms up.|Pull them down quickly and keep your ribs down.','Go slower.');
x('inch','Inchworms','cardio',1,'w','inchworm-plank','Fold forward and put your hands on the floor.|Walk your hands out to a plank.|Walk them back in and stand up.','Bend your knees.');
x('stepburpee','Step-Back Burpees','cardio',2,'w','@burpee*3','Bend down and put your hands on the floor.|Step back to a plank, one foot at a time. The clip shows the jumping version.|Step in and stand tall with your arms up.','Put your hands on a chair.');
x('climber','Mountain Climbers','cardio',2,'w','@mountain-climber','Hold a high plank.|Drive one knee towards your chest.|Swap quickly and keep your hips low.','Put your hands on a chair.');
x('dogdrive','Down Dog Knee Drives','cardio',2,'w','downward-dog-to-knee-drive','Start in an upside-down V.|Swing forward and drive one knee under you.|Push back and swap.','Go slower.');
x('jacks','Jumping Jacks','cardio',2,'j','jumping-jacks','Stand tall.|Jump your feet wide as your arms go overhead.|Jump back in and land softly.','Step out instead of jumping.');
x('highknees','High Knees','cardio',2,'j','high-knees-switch','Run on the spot with knees to hip height.|Land softly on the balls of your feet.|Pump your arms.','March instead.');
x('heelflick','Heel Flicks','cardio',2,'j','heel-flicks*1','Jog on the spot.|Kick your heels towards your bottom, one after the other.|Land softly.','Do it walking.');
x('squatjump','Squat Jumps','cardio',3,'jn','jump-squat','Sit into a squat.|Jump up and straighten your legs.|Land softly and sink into the next one.','Rise onto your toes instead of jumping.');
x('jumplunge','Jumping Lunges','cardio',3,'jn','plyo-lunge','Lower into a lunge.|Jump and swap legs in the air.|Land softly with bent knees.','Step back into each lunge.');
x('burpee','Burpees','cardio',3,'jw','@burpee*3','Squat and put your hands on the floor.|Jump your feet back to a plank.|Jump them in, then jump up.','Step instead of jumping.');

/* ---------- Warm-up ---------- */
x('wtoe','Easy Toe Walk','warm',1,'l','@toe-walk','Rise onto your toes.|Walk slowly around the room.|Stay tall and breathe.');
x('wbridge','Easy Bridges','warm',1,'l','@glute-bridge','Lie with your heels close to your hips.|Lift your hips a little higher each time.|Lower and repeat at an easy pace.');
x('wlunge','Easy Walking Lunges','warm',1,'ln','@bodyweight-walking-lunge','Hands on your hips.|Take small steps into shallow lunges.|Go a little lower each time.');
x('wkick','Easy Donkey Kicks','warm',1,'lsw','@glute-kickback','Start on hands and knees.|Lift one foot towards the ceiling gently.|Lower and repeat.');
x('wbalance','Standing Balance','warm',1,'ls','@single-leg-balance*1','Stand tall on one leg.|Lift the other knee to hip height.|Hold still and look at one point.');
x('wbug','Easy Dead Bug','warm',1,'a','@dead-bug','Lie with arms up and knees over your hips.|Lower one heel and the opposite arm.|Swap at an easy pace.');
x('wbird','Easy Bird Dog','warm',1,'aw','@bird-dog','Start on hands and knees.|Reach the opposite arm and leg away.|Swap slowly and breathe.');
x('wtwist','Easy Twists','warm',1,'a','@russian-twist','Sit with your feet down.|Turn gently from side to side.|Go a little further each time.');
x('warms','Easy Side Raises','warm',1,'u','@side-lateral-raise','Leave the dumbbells down, or hold them if they feel light.|Lift your arms out to shoulder height.|Lower slowly and breathe.');
x('wpress','Easy Overhead Reaches','warm',1,'u','@standing-dumbbell-press','Leave the dumbbells down, or hold them if they feel light.|Reach both arms up.|Draw your elbows down and squeeze your back.');
x('wfront','Easy Front Raises','warm',1,'u','@front-dumbbell-raise','Leave the dumbbells down, or hold them if they feel light.|Lift both arms in front of you.|Lower slowly.');
x('wopen','Easy Arm Opens','warm',1,'u','@reverse-flyes','Lean forward with a long back. Leave the dumbbells down.|Open your arms wide.|Squeeze your shoulder blades and lower.');
x('swings','Leg Swings','warm',1,'ls','leg-swing-front-to-back','Hold a wall if you need to.|Swing one leg back and forward.|Stay tall and let it loosen.');
x('latswing','Side Leg Swings','warm',1,'ls','lateral-leg-swing','Hold a wall if you need to.|Swing one leg across and out to the side.|Keep your hips facing forward.');
x('ninety','90/90 Hip Switches','warm',1,'l','90-90-switch','Sit with knees bent and hands behind you.|Drop both knees to one side.|Lift and roll them to the other side.');
x('halflift','Forward Fold to Half Lift','warm',1,'l','standing-forward-fold-to-half-lift','Fold forward with soft knees.|Slide your hands up your shins and lengthen your back.|Fold down again.');
x('pedal','Down Dog Pedals','warm',1,'lw','downward-dog-pedal','Make an upside-down V.|Bend one knee and press the other heel down.|Swap slowly.');
x('halfsplit','Lunge to Half Split','warm',1,'ls','low-lunge-to-half-split','Start in a low lunge.|Shift your hips back and straighten the front leg.|Rock forward again.');
x('warmcalf','Easy Calf Raises','warm',1,'l','bodyweight-calf-raise','Stand tall.|Rise onto your toes.|Lower and repeat at an easy pace.');
x('warmsit','Easy Squats','warm',1,'l','@bodyweight-squat','Stand hip-width with arms forward.|Sit a little way down.|Stand and repeat at an easy pace.');
x('catcow','Cat Cow','warm',1,'lua','cat-cow-flow','Start on hands and knees.|Let your belly drop and look forward.|Round your back and tuck your chin.');
x('rolldown','Roll Down','warm',1,'a','pilates-roll-down','Stand tall.|Roll down one bone at a time and let your arms hang.|Roll up slowly.');
x('worlds','World\'s Greatest Stretch','warm',1,'as','worlds-greatest-stretch','Step into a long lunge with both hands down.|Turn and reach one arm to the ceiling.|Bring it back and repeat.');
x('warmmarch','Easy March','warm',1,'a','high-knees-switch','March on the spot.|Lift your knees a little higher each time.|Swing your arms.');
x('sideflow','Side Bend Flow','warm',1,'ua','standing-side-bend-flow','Stand tall and reach your arms overhead.|Lean to one side and feel your waist stretch.|Come up and lean to the other side.');
x('armlift','Arm Raises','warm',1,'u','bodyweight-lateral-raise','Stand tall.|Lift your arms out to shoulder height.|Lower slowly and breathe.');
x('armpress','Easy Overhead Reaches','warm',1,'u','bodyweight-overhead-press','Stand with fists at your shoulders.|Reach both arms up.|Draw your elbows down and squeeze your back.');
x('dynneedle','Thread the Needle Flow','warm',1,'us','thread-the-needle-flow','Start on hands and knees.|Slide one arm under your body and lower the shoulder.|Return to the start.');
x('spinetwist','Seated Spine Twist','warm',1,'u','pilates-spine-twist','Sit tall with arms wide.|Turn from your waist to one side.|Come back and turn to the other side.');

/* ---------- Stretches ---------- */
x('pigeon','Pigeon Pose','stretch',1,'sl','pigeon-stretch*1','Bring one shin in front of you and the other leg long behind.|Square your hips.|Stay tall, or fold forward if it feels good.','Put a cushion under your hip.');
x('hams','Head to Knee Stretch','stretch',1,'sl','head-to-knee-pose*1','Sit with one leg long and the other foot at your thigh.|Reach towards your foot.|Relax your neck.','Hold your shin.');
x('fold','Seated Forward Fold','stretch',1,'l','seated-forward-fold*1','Sit with both legs long.|Tip from your hips and reach forward.|Soften your knees if they pull.','Hold your shins.');
x('standfold','Standing Forward Fold','stretch',1,'l','standing-forward-fold*1','Stand and fold from your hips.|Let your head and arms hang.|Keep your knees soft.','Rest your hands on a chair.');
x('quad','Standing Quad Stretch','stretch',1,'sl','standing-quad-stretch*1','Stand tall and hold one foot behind you.|Keep your knees close together.|Tuck your tailbone slightly.','Hold a wall.');
x('lyquad','Lying Quad Stretch','stretch',1,'sl','lying-quad-stretch*1','Lie on your side.|Hold the top foot and draw it towards your bottom.|Keep your knees together.','Loop a towel round your foot.');
x('hipflex','Kneeling Hip Flexor Stretch','stretch',1,'sl','kneeling-hip-flexor-stretch*1','Kneel with one foot in front.|Tuck your tailbone and move your hips forward.|Stay tall.','Put a cushion under your knee.');
x('lowlunge','Low Lunge Reach','stretch',1,'sl','low-lunge*1','Take a long lunge with the back knee down.|Sink your hips forward.|Reach both arms up.','Rest your hands on your front thigh.');
x('butterfly','Butterfly Stretch','stretch',1,'l','butterfly-stretch*1','Sit with the soles of your feet together.|Hold your feet and sit tall.|Let your knees drop.','Sit on a cushion.');
x('frogst','Frog Stretch','stretch',1,'l','frog-stretch*1','From hands and knees, slide your knees wide.|Rest on your forearms.|Ease your hips back.','Keep your knees closer.');
x('wide','Wide-Leg Forward Fold','stretch',1,'l','wide-legged-forward-fold*1','Stand with your feet wide.|Fold from your hips and let your hands hang to the floor.|Keep your knees soft.','Rest your hands on a chair.');
x('straddle','Seated Straddle','stretch',1,'l','seated-straddle-stretch*1','Sit with your legs wide.|Walk your hands forward.|Keep your back long.','Sit on a cushion.');
x('happy','Happy Baby Pose','stretch',1,'l','happy-baby*1','Lie back and hold your feet or shins.|Draw your knees towards your armpits.|Keep your lower back on the mat.','Hold behind your knees.');
x('calfst','Calf Stretch','stretch',1,'sl','standing-calf-stretch*1','Stand with one foot well behind you.|Press the back heel down and keep that knee straight.|Lean gently forward.','Rest your hands on a wall.');
x('lizard','Lizard Pose','stretch',1,'sl','lizard-stretch*1','Step one foot outside your hands.|Sink your hips.|Breathe into the stretch.','Put your back knee down.');
x('wallham','Wall Hamstring Stretch','stretch',1,'sl','wall-hamstring-stretch*1','Lie in a doorway with one leg up the frame.|Straighten that knee as far as is comfortable.|Relax your shoulders.','Move further from the wall.');
x('adductst','Standing Inner Thigh Stretch','stretch',1,'sl','standing-adductor-stretch*1','Stand very wide.|Bend one knee and keep the other leg straight.|Rest your hands on your thigh.','Take a narrower stance.');
x('sideangle','Side Angle Stretch','stretch',1,'sl','extended-side-angle*1','Take a wide stance and bend one knee.|Rest that forearm on your thigh.|Reach the other arm over your ear.','Keep your hand on your hip.');
x('kneechestst','Knee to Chest','stretch',1,'sl','knee-to-chest-stretch*1','Lie on your back.|Hug one knee to your chest.|Keep the other leg long.','Bend the other knee.');
x('supbutter','Reclined Butterfly','stretch',1,'l','reclined-butterfly*1','Lie back with the soles of your feet together.|Let your knees fall open.|Rest your arms by your sides.','Put cushions under your knees.');
x('legswall','Legs Up the Wall','stretch',1,'l','legs-up-the-wall*1','Lie with your hips close to a wall.|Rest your legs up against it.|Breathe slowly.','Move further from the wall.');
x('child','Child\'s Pose','stretch',1,'u','childs-pose*1','Kneel and sit back to your heels.|Reach your arms forward.|Rest your forehead down.','Put a cushion under your hips.');
x('puppy','Puppy Pose','stretch',1,'u','puppy-pose*1','Kneel with your hips over your knees.|Walk your hands forward.|Let your chest sink.','Rest your forehead on a cushion.');
x('crosslat','Cross-Body Shoulder Stretch','stretch',1,'su','cross-body-shoulder-stretch*1','Bring one arm across your chest.|Hold it with the other arm.|Keep your shoulder down.');
x('needle','Thread the Needle','stretch',1,'su','thread-the-needle*1','From hands and knees, slide one arm under you.|Rest your shoulder and head on the mat.|Breathe into your upper back.');
x('chestopen','Doorway Chest Stretch','stretch',1,'u','doorway-chest-stretch*1','Stand in a doorway with a forearm on each side.|Step through gently.|Feel your chest open.','Lower your elbows.');
x('tric','Overhead Tricep Stretch','stretch',1,'su','overhead-triceps-stretch*1','Reach one arm up and bend the elbow.|Ease the elbow back with your other hand.|Keep your ribs down.');
x('cobra','Cobra Stretch','stretch',1,'u','cobra-stretch*1','Lie face down with hands under your shoulders.|Lift your chest gently.|Keep your hips on the mat.','Rest on your forearms.');
x('suptwist','Supine Spinal Twist','stretch',1,'su','supine-spinal-twist*1','Lie on your back with arms wide.|Drop one knee across your body.|Keep both shoulders down.','Put a cushion under your knee.');
x('sidest','Standing Side Bend','stretch',1,'su','standing-side-bend*1','Reach both arms overhead.|Lean to one side.|Keep your chest facing forward.');
x('spinal','Seated Spinal Twist','stretch',1,'su','seated-spinal-twist*1','Sit and cross one foot over the other leg.|Hug the knee and turn towards it.|Grow taller as you breathe in.','Keep the bottom leg straight.');
x('neck','Neck Side Stretch','stretch',1,'su','neck-side-stretch*1','Stand tall.|Tip one ear towards your shoulder.|Rest your hand on your head without pulling.');
x('triangle','Triangle Pose','stretch',1,'su','triangle-pose*1','Stand wide and reach one hand down to your shin.|Lift the other arm to the ceiling.|Keep both legs long.','Rest your hand on your thigh.');
x('downdog','Downward Dog','stretch',1,'uw','downward-dog*1','Lift your hips up and back.|Push the floor away and lengthen your back.|Let your heels sink.','Bend your knees.');
x('wrist','Wrist Stretch','stretch',1,'uw','kneeling-wrist-stretch*1','Kneel and put your palms on the floor.|Lean gently until your forearms stretch.|Ease off if it pinches.');
x('corpse','Corpse Pose','rest',1,'','savasana*1','Lie on your back with arms and legs relaxed.|Close your eyes.|Let your breath slow down.');
