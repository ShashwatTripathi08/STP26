import { useState } from 'react'
import type { PointerEvent, ReactElement } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { PROJECTS } from '../data/portfolioData'
import { usePointerFine } from '../hooks/usePointerFine'
import { useResolvedSources } from '../lib/imageTools'
import { MOTION } from '../types/portfolio'
import type { ProjectItem } from '../types/portfolio'
import { TransitionLink } from './TransitionLink'

export interface HoverStripProps {
  projects?: ProjectItem[]
  shortTitles?: boolean
}

export function HoverStrip({ projects = PROJECTS, shortTitles = true }: HoverStripProps): ReactElement {
  const pointerFine = usePointerFine()
  const [active, setActive] = useState<number | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, MOTION.PREVIEW_SPRING)
  const springY = useSpring(y, MOTION.PREVIEW_SPRING)
  const sources = useResolvedSources(
    projects.map((project) => ({
      src: project.imageSrc,
      spec: {
        index: project.index,
        title: shortTitles ? project.shortTitle : project.title,
        caption: project.category,
        accent: project.accent,
        tone: 'accent',
      },
    })),
  )

  const handleMove = (event: PointerEvent<HTMLUListElement>): void => {
    x.set(event.clientX + 32)
    y.set(event.clientY - 110)
  }

  return (
    <>
      <ul
        className="group/list border-b border-line-hairline"
        onPointerMove={pointerFine ? handleMove : undefined}
        onPointerLeave={() => setActive(null)}
      >
        {projects.map((project, index) => (
          <li key={project.slug} onPointerEnter={() => setActive(index)}>
            <TransitionLink
              to={'/projects/' + project.slug}
              holdKey={'strip-' + project.slug}
              strength={0.35}
              className="group/row grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 gap-y-1 border-t border-line-hairline py-6 transition-opacity duration-300 hover:!opacity-100 group-hover/list:opacity-40 md:grid-cols-[3rem_1fr_11rem_4.5rem_2rem] md:py-8"
            >
              <span className="font-mono text-[11px] tracking-index text-ink-muted">{project.index}</span>
              <span className="font-display text-[clamp(1.9rem,5.2vw,4.2rem)] font-semibold leading-[1.02] tracking-tightest transition-transform duration-500 group-hover/row:translate-x-3">
                {shortTitles ? project.shortTitle : project.title}
              </span>
              <span className="hidden font-mono text-[11px] tracking-index text-ink-muted md:block">
                {project.category.toUpperCase()}
              </span>
              <span className="font-mono text-[11px] tracking-index text-ink-muted">{project.year}</span>
              <ArrowUpRight
                size={20}
                strokeWidth={1.75}
                className="hidden transition-transform duration-300 group-hover/row:-translate-y-1 group-hover/row:translate-x-1 md:block"
                aria-hidden="true"
              />
              <span className="col-start-2 max-w-xl text-sm text-ink-secondary md:col-end-4">{project.tagline}</span>
            </TransitionLink>
          </li>
        ))}
      </ul>

      {pointerFine && sources ? (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[55] h-[200px] w-[320px] overflow-hidden rounded-md border border-line-hairline"
          style={{ x: springX, y: springY }}
          initial={false}
          animate={{ opacity: active === null ? 0 : 1, scale: active === null ? 0.92 : 1 }}
          transition={{ duration: 0.25 }}
        >
          {sources.map((source, index) => (
            <img
              key={projects[index].slug}
              src={source}
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
              style={{ opacity: index === active ? 1 : 0 }}
            />
          ))}
        </motion.div>
      ) : null}
    </>
  )
}