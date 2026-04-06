const quotes = [
  { text: "The only impossible journey is the one you never begin.", author: "Tony Robbins" },
  { text: "It's not what we do once in a while that shapes our lives. It's what we do consistently.", author: "Tony Robbins" },
  { text: "Where focus goes, energy flows.", author: "Tony Robbins" },
  { text: "The quality of your life is the quality of your relationships.", author: "Tony Robbins" },
  { text: "Stay committed to your decisions, but stay flexible in your approach.", author: "Tony Robbins" },
  { text: "Setting goals is the first step in turning the invisible into the visible.", author: "Tony Robbins" },
  { text: "The secret of success is learning how to use pain and pleasure instead of having pain and pleasure use you.", author: "Tony Robbins" },
  { text: "Life is a gift, and it offers us the privilege, opportunity, and responsibility to give something back.", author: "Tony Robbins" },
  { text: "Your past does not equal your future.", author: "Tony Robbins" },
  { text: "In life you need either inspiration or desperation.", author: "Tony Robbins" },
  { text: "The path to success is to take massive, determined action.", author: "Tony Robbins" },
  { text: "Identify your problems, but give your power and energy to solutions.", author: "Tony Robbins" },
  { text: "Beliefs have the power to create and the power to destroy.", author: "Tony Robbins" },
  { text: "People are not lazy. They simply have goals that do not inspire them.", author: "Tony Robbins" },
  { text: "The only limit to your impact is your imagination and commitment.", author: "Tony Robbins" },
  { text: "If you do what you've always done, you'll get what you've always gotten.", author: "Tony Robbins" },
  { text: "Success is doing what you want to do, when you want, where you want, with whom you want, as much as you want.", author: "Tony Robbins" },
  { text: "It is in your moments of decision that your destiny is shaped.", author: "Tony Robbins" },
  { text: "Things do not have meaning. We assign meaning to everything.", author: "Tony Robbins" },
  { text: "Every problem is a gift — without problems we would not grow.", author: "Tony Robbins" },
  { text: "Trade your expectation for appreciation and the world changes for you.", author: "Tony Robbins" },
  { text: "Progress equals happiness.", author: "Tony Robbins" },
  { text: "Live life fully while you're here.", author: "Tony Robbins" },
  { text: "Create a vision and never let the environment, other people's beliefs, or the limits of what has been done in the past shape your decisions.", author: "Tony Robbins" },
  { text: "Massive action is the cure-all.", author: "Tony Robbins" },
  { text: "You see, in life, lots of people know what to do, but few people actually do what they know.", author: "Tony Robbins" },
  { text: "New Year = A New Life! Decide today who you will become, what you will give, and how you will live.", author: "Tony Robbins" },
  { text: "Passion is the genesis of genius.", author: "Tony Robbins" },
  { text: "For changes to be of any true value, they've got to be lasting and consistent.", author: "Tony Robbins" },
  { text: "The meeting of preparation with opportunity generates the offspring we call luck.", author: "Tony Robbins" },
]

export function getDailyQuote() {
  const today = new Date()
  const dayOfYear = Math.floor(
    (today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24)
  )
  return quotes[dayOfYear % quotes.length]
}

export default quotes
