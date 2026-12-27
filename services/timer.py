from time import perf_counter

class Timer:
    def __init__(self, limit):
        self.start, self.limit = perf_counter(), limit
    def elapsed(self):
        return perf_counter() - self.start
    def expired(self):
        return self.elapsed() >= self.limit
