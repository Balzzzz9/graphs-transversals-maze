import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GraphService } from '../../services/graph.service';
import { MazeCell } from '../../models/graph.model';

@Component({
  selector: 'app-maze-solver',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './maze-solver.component.html',
  styleUrl: './maze-solver.component.css'
})
export class MazeSolverComponent implements OnInit {
  maze = signal<MazeCell[][]>([]);
  algorithm = signal<'bfs' | 'dfs'>('bfs');
  isRunning = signal(false);
  rows = signal(21);
  cols = signal(21);
  cellSize = 20;

  constructor(private graphService: GraphService) {}

  ngOnInit() {
    this.generateMaze();
  }

  generateMaze() {
    const newMaze = this.graphService.generateMaze(this.rows(), this.cols());
    this.maze.set(newMaze);
    this.resetVisualization();
  }

  async startSolving() {
    if (this.isRunning()) return;

    this.isRunning.set(true);
    this.resetVisualization();

    const generator = this.algorithm() === 'bfs' 
      ? this.graphService.bfsMaze(this.maze())
      : this.graphService.dfsMaze(this.maze());

    try {
      for await (const mazeState of generator) {
        if (!this.isRunning()) break;
        this.maze.set(mazeState);
      }
    } catch (error) {
      console.error('Maze solving error:', error);
    }

    this.isRunning.set(false);
  }

  stopSolving() {
    this.isRunning.set(false);
  }

  resetVisualization() {
    const currentMaze = this.maze();
    currentMaze.forEach(row => {
      row.forEach(cell => {
        cell.visited = false;
        cell.current = false;
        cell.inPath = false;
      });
    });
    this.maze.set([...currentMaze]);
  }

  getCellClass(cell: MazeCell): string {
    if (cell.isWall) return 'cell wall';
    if (cell.isStart) return 'cell start';
    if (cell.isEnd) return 'cell end';
    if (cell.inPath) return 'cell path';
    if (cell.current) return 'cell current';
    if (cell.visited) return 'cell visited';
    return 'cell';
  }
}
