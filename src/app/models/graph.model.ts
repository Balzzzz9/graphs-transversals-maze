export interface Node {
  id: string;
  x: number;
  y: number;
  label: string;
  visited?: boolean;
  current?: boolean;
  inPath?: boolean;
  distance?: number;
}

export interface Edge {
  from: string;
  to: string;
  weight?: number;
  visited?: boolean;
}

export interface Graph {
  nodes: Node[];
  edges: Edge[];
}

export interface MazeCell {
  row: number;
  col: number;
  isWall: boolean;
  isStart?: boolean;
  isEnd?: boolean;
  visited?: boolean;
  current?: boolean;
  inPath?: boolean;
  distance?: number;
}

export interface TraversalStep {
  nodeId: string;
  action: 'visit' | 'backtrack' | 'found';
  path: string[];
  queue?: string[];
  stack?: string[];
}
