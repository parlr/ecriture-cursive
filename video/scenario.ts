import type { Frame } from 'playwright'
import type { Camera } from './camera.ts'
import type { Finger } from './finger.ts'

type Studio = {
  camera: Camera
  finger: Finger
  app: Frame
  /** Opens the app as on the first visit. */
  openApp: () => Promise<void>
  showCard: (id: 'title' | 'end', shown: boolean) => Promise<void>
}

/**
 * The story of the video, told to parents.
 * Captions sit next to the action they describe, so they stay in sync.
 */
export async function play({ camera, finger, app, openApp, showCard }: Studio) {
  const button = (name: string) => app.getByRole('button', { name, exact: true })
  // Away from the button it has just tapped, so people can read the screen.
  const stepAside = () => finger.moveTo([1180, 420], 0.5)

  // Off camera: a child who practises "é".
  await openApp()
  await app.getByRole('textbox').fill('Tom')
  await button("C'est parti").click()
  await button('Réglages').click()
  await camera.wait(0.3)
  await app.getByRole('textbox', { name: 'Liste des caractères' }).fill('éàç')
  await button('Retour').click()
  await camera.wait(0.6)
  await finger.show()
  await camera.wait(0.4)

  camera.rolling = true
  await camera.caption(
    { fr: 'Votre enfant apprend à écrire\nen lettres cursives ?', en: 'Is your child learning\ncursive handwriting?' },
    3.2,
    async () => {
      await finger.trace('é', 0, 1.5)
      await finger.trace('é', 1, 0.4)
      await finger.tap(button('Vérifier'), 0.4)
    },
  )
  await stepAside()
  await camera.wait(1.2)

  await showCard('title', true)
  await camera.caption(
    {
      fr: 'Écriture cursive l’entraîne,\ndirectement dans le navigateur.',
      en: 'Écriture cursive lets them practise,\nright in the browser.',
    },
    3.6,
    async () => {
      await camera.wait(0.5)
      await finger.show(false)
      camera.rolling = false
      await openApp()
      camera.rolling = true
    },
  )
  await showCard('title', false)
  await finger.show()

  await camera.caption(
    {
      fr: '1. Léa tape son prénom.\nIl reste sur l’appareil.',
      en: '1. Léa types her first name.\nIt stays on the device.',
    },
    3.6,
    async () => {
      await camera.wait(0.4)
      const name = app.getByRole('textbox')
      await finger.tap(name, 0.6)
      for (const letter of 'Léa') {
        await name.pressSequentially(letter)
        await camera.wait(0.2)
      }
      await camera.wait(0.3)
      await finger.tap(button("C'est parti"), 0.5)
    },
  )

  await camera.caption(
    { fr: '2. Elle repasse sur la lettre\navec le doigt.', en: '2. She traces the letter\nwith her finger.' },
    3.5,
    () => finger.trace('A', 0, 3.2),
  )
  await camera.caption(
    { fr: '3. Elle touche « Vérifier ».', en: '3. She taps “Vérifier” (check).' },
    1.8,
    () => finger.tap(button('Vérifier'), 0.6),
  )
  await camera.caption(
    {
      fr: 'Il manque la barre du A !\nL’application l’invite à réessayer.',
      en: 'The bar of the A is missing!\nThe app invites her to try again.',
    },
    3.4,
    stepAside,
  )
  await camera.caption(
    { fr: 'Léa ajoute la barre\net vérifie encore.', en: 'Léa adds the bar\nand checks again.' },
    2.4,
    async () => {
      await finger.trace('A', 1, 0.9)
      await finger.tap(button('Vérifier'), 0.6)
    },
  )
  await camera.caption(
    {
      fr: 'Bravo ! Le tracé ressemble assez\nau modèle : la lettre est réussie.',
      en: 'Bravo! The drawing is close enough\nto the model: the letter is done.',
    },
    3.6,
    stepAside,
  )

  await camera.caption(
    {
      fr: 'Dans les réglages, vous choisissez\nles signes à écrire.',
      en: 'In the settings, you choose\nwhat to write.',
    },
    3.2,
    async () => {
      await finger.tap(button('Réglages'), 0.7)
      await camera.wait(0.9)
      await finger.moveTo([800, 640], 0.5)
    },
  )
  await camera.caption(
    {
      fr: 'Sans les majuscules,\nLéa passe aux minuscules.',
      en: 'Without capitals,\nLéa moves on to small letters.',
    },
    3.8,
    async () => {
      await finger.tap(button('Majuscules'), 0.5)
      await camera.wait(0.7)
      await finger.tap(button('Retour'), 0.8)
      await stepAside()
      await camera.wait(1.4)
    },
  )

  await finger.show(false)
  await showCard('end', true)
  await camera.caption(
    {
      fr: 'Essayez avec votre enfant :\nparlr.github.io/ecriture-cursive',
      en: 'Try it with your child:\nparlr.github.io/ecriture-cursive',
    },
    4.6,
  )
}
