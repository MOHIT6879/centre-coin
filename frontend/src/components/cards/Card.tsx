import { motion } from "framer-motion"

type Props = {
  value: number | null
  highlight?: "win" | "lose" | null
}

const label = (v: number) => {
  if (v === 1) return "A"
  if (v === 11) return "J"
  if (v === 12) return "Q"
  if (v === 13) return "K"
  return v.toString()
}

export default function Card({ value, highlight }: Props) {
  const isHidden = value === null

  return (
    <motion.div
      initial={{ rotateY: 180, scale: 0.95 }}
      animate={{ rotateY: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`
        w-24 h-36 sm:w-28 sm:h-40
        rounded-xl shadow-xl
        flex items-center justify-center
        font-bold text-3xl
        bg-white text-black
        ${highlight === "win" ? "ring-4 ring-emerald-400" : ""}
        ${highlight === "lose" ? "ring-4 ring-red-400" : ""}
      `}
      style={{ transformStyle: "preserve-3d" }}
    >
      {isHidden ? "?" : label(value)}
    </motion.div>
  )
}
