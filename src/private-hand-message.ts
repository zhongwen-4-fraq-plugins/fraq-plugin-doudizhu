export class PrivateHandMessageTracker {
  private readonly messageSequences = new Map<string, number>();

  async replace(
    userId: string,
    messageSeq: number,
    recall: (messageSeq: number) => Promise<void>,
  ): Promise<void> {
    const previousMessageSeq = this.messageSequences.get(userId);
    this.messageSequences.set(userId, messageSeq);
    if (previousMessageSeq !== undefined) await recall(previousMessageSeq);
  }
}
