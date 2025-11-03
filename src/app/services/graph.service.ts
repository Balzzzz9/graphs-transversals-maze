import { Injectable } from '@angular/core';
import { MazeCell } from '../models/graph.model';

@Injectable({
  providedIn: 'root'
})
export class GraphService {

  // Generate a maze
  generateMaze(rows: number, cols: number): MazeCell[][] {
    const maze: MazeCell[][] = [];
    
    // Initialize maze with all walls
    for (let row = 0; row < rows; row++) {
      maze[row] = [];
      for (let col = 0; col < cols; col++) {
        maze[row][col] = {
          row,
          col,
          isWall: true,
          visited: false,
          current: false,
          inPath: false
        };
      }
    }

    // Generate maze using recursive backtracking
    const stack: [number, number][] = [];
    const startRow = 1;
    const startCol = 1;
    
    maze[startRow][startCol].isWall = false;
    stack.push([startRow, startCol]);

    const directions = [
      [-2, 0], [2, 0], [0, -2], [0, 2]
    ];

    while (stack.length > 0) {
      const [currentRow, currentCol] = stack[stack.length - 1];
      const neighbors: [number, number, number, number][] = [];

      for (const [dr, dc] of directions) {
        const newRow = currentRow + dr;
        const newCol = currentCol + dc;
        
        if (newRow > 0 && newRow < rows - 1 && 
            newCol > 0 && newCol < cols - 1 && 
            maze[newRow][newCol].isWall) {
          neighbors.push([newRow, newCol, currentRow + dr / 2, currentCol + dc / 2]);
        }
      }

      if (neighbors.length > 0) {
        const [newRow, newCol, wallRow, wallCol] = 
          neighbors[Math.floor(Math.random() * neighbors.length)];
        
        maze[newRow][newCol].isWall = false;
        maze[wallRow][wallCol].isWall = false;
        stack.push([newRow, newCol]);
      } else {
        stack.pop();
      }
    }

    // Set start and end points
    maze[1][1].isStart = true;
    maze[rows - 2][cols - 2].isEnd = true;

    return maze;
  }

  // BFS for maze
  async *bfsMaze(maze: MazeCell[][]): 
    AsyncGenerator<MazeCell[][]> {
    
    const rows = maze.length;
    const cols = maze[0].length;
    const visited = new Set<string>();
    const queue: [number, number][] = [];
    const parent = new Map<string, [number, number]>();

    // Find start
    let start: [number, number] = [1, 1];
    let end: [number, number] = [rows - 2, cols - 2];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (maze[r][c].isStart) start = [r, c];
        if (maze[r][c].isEnd) end = [r, c];
      }
    }

    queue.push(start);
    visited.add(`${start[0]},${start[1]}`);

    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    while (queue.length > 0) {
      const [row, col] = queue.shift()!;
      
      maze[row][col].current = true;
      maze[row][col].visited = true;

      yield JSON.parse(JSON.stringify(maze));

      maze[row][col].current = false;

      if (row === end[0] && col === end[1]) {
        // Reconstruct path
        let current: [number, number] | undefined = [row, col];
        while (current) {
          maze[current[0]][current[1]].inPath = true;
          current = parent.get(`${current[0]},${current[1]}`);
        }
        yield JSON.parse(JSON.stringify(maze));
        return;
      }

      for (const [dr, dc] of directions) {
        const newRow = row + dr;
        const newCol = col + dc;
        const key = `${newRow},${newCol}`;

        if (newRow >= 0 && newRow < rows && 
            newCol >= 0 && newCol < cols &&
            !maze[newRow][newCol].isWall &&
            !visited.has(key)) {
          
          visited.add(key);
          queue.push([newRow, newCol]);
          parent.set(key, [row, col]);
        }
      }

      await this.sleep(50);
    }
  }

  // DFS for maze
  async *dfsMaze(maze: MazeCell[][]): 
    AsyncGenerator<MazeCell[][]> {
    
    const rows = maze.length;
    const cols = maze[0].length;
    const visited = new Set<string>();
    const stack: [number, number][] = [];
    const parent = new Map<string, [number, number]>();

    // Find start
    let start: [number, number] = [1, 1];
    let end: [number, number] = [rows - 2, cols - 2];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (maze[r][c].isStart) start = [r, c];
        if (maze[r][c].isEnd) end = [r, c];
      }
    }

    stack.push(start);

    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    while (stack.length > 0) {
      const [row, col] = stack.pop()!;
      const key = `${row},${col}`;

      if (visited.has(key)) continue;
      
      visited.add(key);
      maze[row][col].current = true;
      maze[row][col].visited = true;

      yield JSON.parse(JSON.stringify(maze));

      maze[row][col].current = false;

      if (row === end[0] && col === end[1]) {
        // Reconstruct path
        let current: [number, number] | undefined = [row, col];
        while (current) {
          maze[current[0]][current[1]].inPath = true;
          current = parent.get(`${current[0]},${current[1]}`);
        }
        yield JSON.parse(JSON.stringify(maze));
        return;
      }

      for (const [dr, dc] of directions) {
        const newRow = row + dr;
        const newCol = col + dc;
        const newKey = `${newRow},${newCol}`;

        if (newRow >= 0 && newRow < rows && 
            newCol >= 0 && newCol < cols &&
            !maze[newRow][newCol].isWall &&
            !visited.has(newKey)) {
          
          parent.set(newKey, [row, col]);
          stack.push([newRow, newCol]);
        }
      }

      await this.sleep(50);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
