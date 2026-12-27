/** Characters traced right on the first try, over all characters. */
export interface Score {
  firstTry: number
  total: number
}

/** A child who practises on this device. */
export interface User extends Score {
  id: string
  name: string
}
