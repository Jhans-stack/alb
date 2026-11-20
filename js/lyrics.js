/* ============================================================
   bôa — Duvet
   Formato LRC: [minutos:segundos.decimas] texto     (♪ = instrumental)
   Tiempos alineados con el audio real (reconocimiento de voz sobre la cancion).
   Si alguna frase entra antes/despues, ajusta LYRICS_OFFSET (todas a la vez)
   o edita el tiempo de esa linea.
   ============================================================ */

// Segundos. Positivo = la letra aparece mas tarde. Negativo = mas temprano.
window.LYRICS_OFFSET = 0;

// Estribillos [inicio, fin] en segundos: mas brasas y relampago al empezar cada uno.
window.CHORUSES = [[30, 37], [70, 93], [132, 152], [177, 197]];

window.LYRICS_LRC = `
[00:00.4] and you don't seem to understand
[00:05.3] a shame, you seemed an honest man
[00:10.2] and all the fears you hold so dear
[00:14.0] will turn to whisper in your ear
[00:19.8] and you know what they say might hurt you
[00:23.0] and you know that it means so much
[00:26.5] and you don't even feel a thing

[00:30.4] i am falling
[00:33.2] i am fading
[00:35.8] i have lost it all

[00:41.0] and you don't seem the lying kind
[00:45.9] a shame that i can read your mind
[00:50.9] and all the things that i read there
[00:54.7] candle lil' smile that we both share
[01:01.0] and you know i don't mean to hurt you
[01:04.5] but you know that it means so much
[01:07.5] and you don't even feel a thing

[01:10.0] i am falling
[01:12.5] i am fading
[01:15.0] i am drowning
[01:17.5] help me to breathe
[01:22.5] i am hurting
[01:25.0] i have lost it all
[01:27.5] i am losing
[01:30.0] help me to breathe
[01:34.0] ♪

[02:12.5] i am falling
[02:15.0] i am failing
[02:17.5] i am drowning
[02:20.0] help me to breathe
[02:22.5] i am hurting
[02:25.0] i have lost it all
[02:27.5] i am losing
[02:30.0] help me to breathe
[02:33.5] ♪

[02:57.5] i am falling
[03:00.0] i am failing
[03:02.5] i am drowning
[03:05.0] help me to breathe
[03:07.5] i am hurting
[03:10.0] i have lost it all
[03:12.5] i am losing
[03:15.0] help me to breathe
`;
