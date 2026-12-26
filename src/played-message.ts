export class PlayedMessageTracker {
  private readonly messageSequences = new Map<number, number>();

  async record(
    roomId: number,
    messageSeq: number,
    shouldRecallPrevious: boolean,
    recall: (messageSeq: number) => Promise<void>,
  ): Promise<void> {
    const previousMessageSeq = this.messageSequences.get(roomId);
    this.messageSequences.set(roomId, messageSeq);
    if (shouldRecallPrevious && previousMessageSeq !== undefined) await recall(previousMessageSeq);
  }

  clear(roomId: number): void {
    this.messageSequences.delete(roomId);
  }
}
