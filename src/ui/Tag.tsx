import type { ReactNode } from 'react'
import './tag.css'

const Tag = ({ children }: { children: ReactNode }) => <span className="ui-tag">{children}</span>

export default Tag
