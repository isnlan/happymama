import { arePeers, createRound, DIFFICULTIES, DIGITS, formatTime, getCandidates, getConflicts } from '../../utils/sudoku';
import { loadCandidateHighlight, loadRound, saveCandidateHighlight, saveRound } from '../../utils/sudokuStore';

Page({
  data: {
    ready: false,
    settingsOpen: false,
    candidateHighlight: true,
    time: '00:00',
    actions: [
      { id: 'undo', label: '撤销', icon: 'rollback' },
      { id: 'redo', label: '重做', icon: 'rollfront' },
      { id: 'erase', label: '擦除', icon: 'edit-off' },
      { id: 'hint', label: '提示', icon: 'lightbulb' },
    ],
  },

  onLoad({ difficulty } = {}) {
    const saved = difficulty ? null : loadRound();
    this.round = saved && !saved.completed ? saved : createRound(difficulty);
    this.selected = this.round.grid.indexOf(0);
    this.runningSince = null;
    this.candidateHighlight = loadCandidateHighlight();
    const level = DIFFICULTIES.find((item) => item.id === this.round.difficulty);
    if (this.round !== saved) saveRound(this.round);
    this.setData({ ready: true, candidateHighlight: this.candidateHighlight, level: level.label });
    this.renderBoard();
  },

  onShow() {
    this.startClock();
  },

  onHide() {
    this.stopClock();
  },

  onUnload() {
    this.stopClock();
  },

  elapsedMs() {
    return this.round.elapsedMs + (this.runningSince === null ? 0 : Math.max(0, Date.now() - this.runningSince));
  },

  persistRound() {
    saveRound({ ...this.round, elapsedMs: this.elapsedMs() });
  },

  startClock() {
    const { round } = this;
    if (!round || !round.started || round.paused || round.completed || this.runningSince !== null) return;
    this.runningSince = Date.now();
    this.clock = setInterval(() => {
      const time = formatTime(this.elapsedMs());
      if (time !== this.data.time) this.setData({ time });
    }, 250);
  },

  stopClock() {
    if (this.runningSince == null) return;
    const elapsedMs = this.elapsedMs();
    clearInterval(this.clock);
    this.runningSince = null;
    this.round.elapsedMs = elapsedMs;
    this.persistRound();
    this.setData({ time: formatTime(elapsedMs) });
  },

  renderBoard(message) {
    const { round, selected } = this;
    const locked = round.paused || round.completed;
    const editable = !locked && selected >= 0 && !round.givens[selected];
    const conflicts = getConflicts(round.grid);
    const candidates = editable && this.candidateHighlight ? getCandidates(round.grid, selected) : [];
    const showCandidates = candidates.length > 0 && candidates.length <= 3;
    const cells = round.grid.map((digit, index) => {
      const row = Math.floor(index / 9) + 1;
      const column = (index % 9) + 1;
      const given = Boolean(round.givens[index]);
      const active = index === selected;
      const conflict = conflicts[index];
      return {
        index,
        digit: digit || '',
        given,
        active,
        conflict,
        peer: selected >= 0 && arePeers(selected, index),
        label: '第 ' + row + ' 行第 ' + column + ' 列，' + (digit || '空格') +
          (given ? '，题目数字' : '') + (conflict ? '，冲突' : ''),
      };
    });
    const keys = DIGITS.map((digit) => {
      const candidate = showCandidates && candidates.includes(digit);
      return { digit, candidate, label: candidate ? digit + '，候选数字' : String(digit) };
    });
    const disabledActions = {
      undo: locked || round.cursor === 0,
      redo: locked || round.cursor === round.moves.length,
      erase: !editable || !round.grid[selected],
      hint: locked,
    };
    let feedback = message || '选一格，再点下方数字填入。';
    if (conflicts[selected]) {
      feedback = '这个数字在同一行、列或九宫格内重复了。';
    } else if (round.givens[selected]) {
      feedback = '题目自带的数字不能修改。';
    } else if (showCandidates && !message) {
      feedback = '候选数字 ' + candidates.join('、');
    }
    this.setData({
      cells,
      keys,
      keysDisabled: !editable,
      disabledActions,
      paused: round.paused,
      completed: round.completed,
      time: formatTime(this.elapsedMs()),
      feedback: locked ? '' : feedback,
      feedbackConflict: !locked && Boolean(conflicts[selected]),
    });
  },

  selectCell(event) {
    if (this.round.paused || this.round.completed) return;
    this.selected = event.currentTarget.dataset.index;
    this.renderBoard();
  },

  enterDigit(event) {
    this.writeDigit(event.currentTarget.dataset.digit);
  },

  writeDigit(digit, message) {
    const { round, selected } = this;
    if (round.paused || round.completed || selected < 0 || round.givens[selected] || round.grid[selected] === digit) return;
    round.moves.splice(round.cursor, round.moves.length - round.cursor, {
      index: selected,
      previous: round.grid[selected],
      digit,
    });
    round.cursor += 1;
    round.grid[selected] = digit;
    round.started = true;
    this.startClock();
    this.finishEdit(message);
  },

  finishEdit(message) {
    const { round } = this;
    round.completed = round.grid.every((digit, index) => digit === round.solution[index]);
    if (round.completed) this.stopClock();
    else this.persistRound();
    this.renderBoard(message);
  },

  runAction(event) {
    const { action } = event.currentTarget.dataset;
    const { round } = this;
    if (round.paused || round.completed || this.data.disabledActions[action]) return;
    if (action === 'erase') {
      this.writeDigit(0);
    } else if (action === 'hint') {
      this.applyHint();
    } else {
      const undo = action === 'undo';
      const move = round.moves[undo ? round.cursor - 1 : round.cursor];
      round.cursor += undo ? -1 : 1;
      this.selected = move.index;
      round.grid[move.index] = undo ? move.previous : move.digit;
      this.finishEdit();
    }
  },

  applyHint() {
    const { round, selected } = this;
    if (selected < 0 || round.grid[selected] === round.solution[selected]) {
      this.selected = round.grid.findIndex((digit, index) => digit !== round.solution[index]);
    }
    this.writeDigit(round.solution[this.selected], '提示已填入选中的格子。');
  },

  togglePause() {
    const { round } = this;
    if (round.completed) return;
    round.paused = !round.paused;
    if (round.paused && this.runningSince !== null) {
      this.stopClock();
    } else {
      this.startClock();
      this.persistRound();
    }
    this.renderBoard();
  },

  toggleSettings() {
    this.setData({ settingsOpen: !this.data.settingsOpen });
  },

  changeCandidateHighlight(event) {
    this.candidateHighlight = event.detail.value;
    saveCandidateHighlight(this.candidateHighlight);
    this.setData({ candidateHighlight: this.candidateHighlight });
    this.renderBoard();
  },

  returnToPlanet() {
    wx.switchTab({ url: '/pages/planet/index' });
  },
});
