from config.alphabets import ARABIC

def candidates(alphabet):
    return ["arabic"] if alphabet == ARABIC else ["french", "english"]
