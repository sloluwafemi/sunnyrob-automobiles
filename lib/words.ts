const ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]
const teens = [
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
]
const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]

function convertHundreds(num: number): string {
  let result = ""

  if (num >= 100) {
    result += ones[Math.floor(num / 100)] + " hundred "
    num %= 100
  }

  if (num >= 20) {
    result += tens[Math.floor(num / 10)] + " "
    num %= 10
  } else if (num >= 10) {
    result += teens[num - 10] + " "
    return result
  }

  if (num > 0) {
    result += ones[num] + " "
  }

  return result
}

export function toWordsNGN(amount: number): string {
  if (amount === 0) return "zero naira only"

  let result = ""
  let num = Math.floor(amount)

  if (num >= 1000000) {
    result += convertHundreds(Math.floor(num / 1000000)) + "million "
    num %= 1000000
  }

  if (num >= 1000) {
    result += convertHundreds(Math.floor(num / 1000)) + "thousand "
    num %= 1000
  }

  if (num > 0) {
    result += convertHundreds(num)
  }

  return result.trim() + " naira only"
}
