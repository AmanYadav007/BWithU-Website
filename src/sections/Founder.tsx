import { Github, Instagram, Linkedin, Twitter } from 'lucide-react'
import { founder, founderSocials } from '../lib/seoData'

const icons = [
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { key: 'x', label: 'X', Icon: Twitter },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'github', label: 'GitHub', Icon: Github },
] as const

/** Quiet founder note at the bottom of About. Deliberately small, no highlight (Aman, 19 Dec). */
export function FounderNote() {
  const shown = icons.filter((i) => founderSocials[i.key])
  return (
    <div id="founder" className="mt-16 flex max-w-2xl items-center gap-4 border-t border-line pt-8">
      <span className="h-14 w-14 shrink-0 overflow-hidden rounded-full">
      <span className="h-14 w-14 shrink-0 overflow-hidden rounded-full">
      <img
        src={founder.photo}
        alt={founder.alt}
        width={56}
        height={56}
        loading="lazy"
        className="h-14 w-14 shrink-0 rounded-full object-cover object-[50%_22%] scale-[1.6]"
      />
      </span>
      <div className="min-w-0 text-[15px] leading-relaxed text-ink-2">
        <p>
          Built by {founder.name}, founder. <span className="text-ink-3">“{founder.motto.replace(/\.$/, '')}.”</span>
        </p>
        {/* TODO(Aman): one or two lines of bio can go here later. */}
        {shown.length > 0 && (
          <ul className="mt-2 flex gap-3" aria-label="Aman Yadav on social media">
            {shown.map(({ key, label, Icon }) => (
              <li key={key}>
                <a
                  href={founderSocials[key]}
                  target="_blank"
                  rel="noopener me"
                  aria-label={`${label}: Aman Yadav`}
                  className="text-ink-3 transition-colors hover:text-ink"
                >
                  <Icon size={16} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
