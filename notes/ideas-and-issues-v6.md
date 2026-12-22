Note that a number of tickets will be filed in the reports directory. This document covers everything that doesn't make it into the reports directory. This might include meta issues like framerate, or animation issues that can't be captured in a single frame because they take place over time

## ideas

- dollhouse in dollhouse, recursive inf, flip, mitigate dust
- [ ] add a secret room that controls the weather somewhere
    - [ ] if lightning storm, then flashes should cast appropriate shadows
- [ ] snowglobe that contains the street itself, maybe find a way to create an environmental "pointer" to the entire scene, rerendering it in the snowglobe at a lower fidelity in such a way that the contents of the snowglobe don't even need to be stored
- should create an index of everything interesting that can be found
- when raining (subject to weather change), would be nice if when small the water droplets fall in slow motion, and the world is reflected through them
- rat scurrying into drain
- asset manager is nice. It would be cool to turn this project into a template project with the asset manager and various tools for environment development, along with markdown skills for agents so other games could be developed quickly too using the accumulated tools/skills/etc that have been discovered/created on this project.
    - eg: asset manager, or tricks like "when creating a building, pull real floorplans", or optimization tricks found, or directives for world building, or the review process that spawns subagents in a harness so they can explore the world and find issues
    - any time something is added (asset, space, etc) it needs to go through an adversarial review phase
- there should be a room, which has time controls. the daylight should not change by itself, it should only be changeable from the room. that way the user can set any time of day or night they prefer. When the time changes, shadows and lighting should change SMOOTHLY, not a instant jump in 5 seconds between the start and the end as the sun moves
- other big things to add like mail tunnel or subway
- it would be really awesome if you could talk to an agent while in the world and ask it to modify stuff and see the change take place in the world around you without resetting the state of the environment, as though the changes were actually happening in the game
    - this actually already seems to be working? strangely enough. wasn't expecting it, but even in the index.html file, it seems to be refreshing automatically without losing state or resetting the game and stuff is just changing in the environment while the agent is working, which is really strange and insanely cool
    - can probably do this by just exposing some kind of debug stream, which reports state of game and player and environment along with screenshot to agent, which agent can query when prompted
    - see if it's possible to set up the debugger so it can stream directly to the agent so the agent can see what you're seeing while you go through the world. if there were a way to press a key, enter a message, and such that on submission it's forwarded directly to the agent, codex, claude, gemini, etc, like some kind of observer that triggers the agent to start work when you make request stuff so you can see the world change around you live updating as you're in it
    - this could even be a web service/web app which allows you to create worlds in real time?
- the doll house in the toy shop is amazing and super cool, but its a bit bare and it would be nice if there was more stuff
- stuff clipping through other stuff is a major recurring issue. happens a lot when an object that is interactive enters a new state, which would've have been accounted for when just screenshotting an object without interacting with it
- the orb in the back patio is now broken when you look through it, with the scene outside not rendering most objects, including not rendering the wall art, which is also now occluded
- when making modifications, do blind review with subagents to see which is preferred as a way of measuring regression
- loading screen takes a while. should be a low poly minimap showing scene buildout above loading bar
    - improving the loading screen? It takes a little while, so I was thinking having a super minimal 3d model which can load in less than a second that hovers above the loading bar and fills in as the progress bar continues could be cool. Like a wireframe
    - also the speed of the loading bar is pretty uneven. it gets to about 70% fast and then spends a long time there

## issues

- light shifts suddenly, could be fixed by hidden room deep inside that shifts light
- telescope on roof broken
- telescope in apartment during day shows water tower, but at night shows saturn, why would the water tower only occlude view in day?
- loading time is long, would lose a bunch of people
- cash register opening in book store clipping through book
- turtle next to tree clipping through root
- lift door clips through floor when going up
- framerate extremely low, ~20fps and jittery, significant optimization needed
- pigeons are absolutely terrible. their legs don't move when they walk, and they go in circles without changing angle, often backwards. when they take off the unchanging pigeon asset just launches into the air. comically bad.
- remove all references to "things that answer" as a way of refering to things that are interactive. "things that answer" is annoying claudish.
- for lighting, check codevember-2026/18. That's a rendering of a church. Specifically look at the lighting. so much better
- textures shouldn't move over surfaces of moving objects, it's like the texture is globally frozen in place, and the object is moving without the texture moving, which causes it to look like the texture is moving over the surface
- there should be another size between the biggest and the second biggest
- can't see down into water tower or change size on top, it says finish climbing to change size even though already finished climbing
- art changes significantly depending on how close you are to it
- NPC behavior complexity is low. lotta work needed on this front. shouldn't just walk in circles
- it would be good to maybe add a performance recorder of some sort, maybe combined with a logger, to the debug mode, because I'm noticing that in chrome even though it's smooth, there are frequent frame drops where it stutters between the smoothness.
- showed to friend, he was trying to get on train and couldn't, it kept saying spin the top and the time window expired and the train started moving. The tops should be moved, and the train, should be ideally stationary, with a highly visible button you can press or lever you can pull to start the train
- other points from friend:
    - make phone calls
    - fall of tables