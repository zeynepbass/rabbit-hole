import type { Edge, Node } from '@xyflow/react'
import type { RelationEdgeData, TopicNodeData } from '@/types/graph'

export type TopicNode = Node<TopicNodeData, 'topic'>
export type RelationEdge = Edge<RelationEdgeData, 'relation'>

export type EditorTool = 'select' | 'pan' | 'connect'
