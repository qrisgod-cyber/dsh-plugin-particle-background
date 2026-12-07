# Particle background

A decoration bundle that replaces the blank home background with the classic
"points and lines" canvas particle animation: drifting particles connect to
nearby neighbours with lines whose opacity and width follow the distance, and
the pointer pushes nearby particles away.

## Where it shows

The animation occupies a `conversation.hero.frame` layer (`particle-background`)
and paints only while the standalone blank home is visible — the same surface
the built-in click-triggered whale decoration uses. It draws at negative
z-index above the Conversation background and below every Conversation
element, so the headline, workspace picker, and composer card stay fully
interactive and readable. Opening a session or any global panel removes the
canvas until the home returns.

## Behavior

- Colors are the source material's bright pink/magenta palette on dark
  backgrounds; the same family is darkened about 50% on light backgrounds.
- Particle density scales with the column area (about 90–300 particles) and
  the canvas backing store follows the device pixel ratio.
- The system `prefers-reduced-motion` preference renders one static frame
  instead of the animation loop; leaving the home disposes the canvas,
  the resize observer, and the pointer listener.

## Limitations

- The sidebar, right panel, and in-session backgrounds keep the theme fill;
  this bundle only replaces the blank home surface.
- The built-in whale still plays on home clicks; it stays faint and does not
  conflict with the particle layer.
- Theme changes made after the home has mounted are picked up on the next
  home visit, not live mid-frame.
