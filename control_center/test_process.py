from process_manager import MissionProcess

def print_line(line):
    print(line)

mp = MissionProcess("../ft_amc")
mp.register_listener(print_line)
mp.start()

input("Press ENTER to stop...\n")
