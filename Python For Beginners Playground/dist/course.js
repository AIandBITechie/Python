export const units = ['Getting started','Decisions & logic','Collections','Loops','Functions','Practical Python'];
export const lessons=[];
function add(name,topic,intro,starter,task,hint,answer,goal,rule,tip,input=''){
 const i=lessons.length;
 lessons.push({name,topic,intro,starter,task,hint,answer,goal:String(goal),rule,tip,input,index:i,unit:Math.floor(i/5),id:'lesson/'+(i+1)})
}
add('Hello, Python!','print()', 'Use `print()` to display a message. Put your text inside quotes and watch the robot bring it to life.',
'# Your first Python program\nprint("Hello, Python!")',
'Change the greeting so the robot says `Hello, world!`','Keep the quotes and parentheses. Replace Python with world, using a lowercase w.',
'print("Hello, world!")','Hello, world!','print','Python reads your code from top to bottom. A line starting with `#` is a comment and does not run.')
add('Variables','name = value','A variable gives a value a name. Use `=` to assign it, then use the name without quotes to retrieve it.',
'name = "River"\nprint(name)','Store `Luna` in a variable called `name` and print its value.','Change the text on the first line. Keep print(name).','name = "Luna"\nprint(name)','Luna','var:name','Names are case-sensitive. `Name` and `name` refer to different variables.')
add('Numbers & math','+  -  *  /  **','Multiply with `*`, divide with `/` and use `**` for powers. Parentheses let you choose what happens first.',
'price = 4\nitems = 3\ntotal = price * items\nprint(total)','Use multiplication to calculate the cost of 5 tickets at 7 dollars each. Print the number.','Multiply 7 by 5 with the * operator.','price = 7\nitems = 5\nprint(price * items)',35,'Mult','Division with `/` produces a float. `//` rounds the quotient down and `%` gives the remainder.')
add('Strings & f-strings','f"{value}"','Strings store text. In an f-string, Python replaces each expression inside curly braces with its value.',
'city = "Austin"\nprint(f"Hello, {city}!")','Use an f-string to greet Dallas.','Set city to "Dallas". Keep the f before the opening quote.','city = "Dallas"\nprint(f"Hello, {city}!")','Hello, Dallas!','JoinedStr','You can put an expression like `{2 + 3}` inside an f-string.')
add('Input & types','input() · int()','The input box supplies one line per `input()` call. It returns text. Convert digits to an integer with `int()` before doing math.',
'age = int(input())\nprint(age + 1)','Read the supplied number and print twice its value. Use the original input of 6 for this check.','Multiply int(input()) by 2. To experiment, change the input box and run again.','number = int(input())\nprint(number * 2)',12,'input,int,Mult','Other useful conversions include `float("2.5")` and `str(42)`. Text like "six" cannot be converted by int().','6')
add('Comparisons','==  !=  <  >=','A comparison returns `True` or `False`. Use two equals signs for a comparison and one for an assignment.',
'score = 80\nprint(score > 80)','Test whether 80 is greater than or equal to 80.','Try >= to include a score at the boundary.','score = 80\nprint(score >= 80)','True','GtE','Chain comparisons such as `0 <= score <= 100` to check an interval.')
add('If & else','if … else','An `if` statement runs its indented block when the test is true. Otherwise the `else` block runs.',
'stock = 0\nif stock > 0:\n    print("Available")\nelse:\n    print("Sold out")','Give the store 4 items and use the branch to print Available.','Change the stock value. Keep the colon after the condition.','stock = 4\nif stock > 0:\n    print("Available")\nelse:\n    print("Sold out")','Available','If','Indent each line of a block by the same amount. Four spaces is the usual choice.')
add('Multiple paths','elif','Python checks each condition in order. With `elif`, only the first matching block runs.',
'temp = 12\nif temp >= 30:\n    print("Hot")\nelif temp >= 20:\n    print("Warm")\nelse:\n    print("Cool")','Set the temperature to 25 and use the middle branch to print Warm.','25 fails the first test but passes the second.','temp = 25\nif temp >= 30:\n    print("Hot")\nelif temp >= 20:\n    print("Warm")\nelse:\n    print("Cool")','Warm','elif','Put the most specific cases first. A broader condition can hide cases below it.')
add('Combining conditions','and · or · not','Use `and` when both conditions must pass, `or` when either can pass, and `not` to reverse a truth test.',
'paid = True\nin_stock = False\nprint(paid and in_stock)','Check whether the order is paid OR in stock. Keep the original values.','Use or between the two names.','paid = True\nin_stock = False\nprint(paid or in_stock)','True','Or','Python can stop as soon as it knows the result. For example, `False and missing_name` does not look up the missing name.')
add('Missing values','is None','Use `None` when no value is available. A score of zero is different from a missing score.',
'score = None\nif score is None:\n    print("Missing")\nelse:\n    print(score)','Set score to zero and keep the None check. Print the recorded score.','Use 0 without quotes. Check absence with is None.','score = 0\nif score is None:\n    print("Missing")\nelse:\n    print(score)',0,'Is','Both zero and None are false in a truth test. `is None` distinguishes them.')
add('Lists & indexing','items[index]','A list keeps values in order. The first position is 0. Negative indexes count back from the end.',
'colors = ["red", "blue", "mint"]\nprint(colors[0])','Print the last color using a negative index.','The last position is -1.','colors = ["red", "blue", "mint"]\nprint(colors[-1])','mint','Subscript,USub','An out-of-range index raises IndexError. `len(colors)` counts the items.')
add('Slicing sequences','items[start:stop]','A slice starts at one index and stops just before the other. It returns a new sequence.',
'values = [3, 5, 8, 13, 21]\nprint(values[:2])','Slice out the middle three values.','Start at 1 and stop before index 4.','values = [3, 5, 8, 13, 21]\nprint(values[1:4])','[5, 8, 13]','Slice','Add a third value for the step. `values[::-1]` reverses a list.')
add('Updating a list','append() · len()','Lists are mutable. The `append()` method adds one item to the end, changing the list in place.',
'cart = ["tea"]\ncart.append("milk")\nprint(len(cart))','Append one more item and print the new size of the cart.','Use cart.append("bread") before the print call.','cart = ["tea"]\ncart.append("milk")\ncart.append("bread")\nprint(len(cart))',3,'append,len','Calling append returns None. Keep the original list rather than assigning the result of append.')
add('Tuples & sets','tuple · set()','A tuple holds a fixed sequence. A set keeps distinct values and has no guaranteed display order.',
'ids = (10, 10, 20)\nunique = set(ids)\nprint(len(unique))','Count distinct IDs in the tuple (10, 10, 20, 30).','Add 30 to the tuple. Pass the tuple to set before counting.','ids = (10, 10, 20, 30)\nprint(len(set(ids)))',3,'Tuple,set,len','Use an empty `set()` for a new set. Empty braces create a dictionary.')
add('Dictionaries','record[key]','A dictionary connects a key to a value. Use the key in brackets to look up the value you need.',
'order = {"item": "pen", "qty": 4}\nprint(order["item"])','Look up and print the quantity using the qty key.','Put "qty" inside the brackets.','order = {"item": "pen", "qty": 4}\nprint(order["qty"])',4,'Dict,Subscript','Use `order.get("price", 0)` to supply a fallback if the price key is missing.')
add('For loops','for … in','A for loop visits one value at a time. Each trip through the indented code is an iteration.',
'for fruit in ["pear", "lime"]:\n    print(fruit)','Use one for loop to print red, blue and mint on separate lines.','Replace the two fruits with three color strings.','for color in ["red", "blue", "mint"]:\n    print(color)','red\nblue\nmint','For','Watch the loop variable change in the 3D view. Move the print outside the loop to see only the last value.')
add('Counting with range','range(start, stop, step)','The end of a range is excluded. Use an optional third argument to change the step.',
'for n in range(1, 4):\n    print(n)','Print 2, 4 and 6 on separate lines using range.','Start at 2, stop before 7 and step by 2.','for n in range(2, 7, 2):\n    print(n)','2\n4\n6','For,range','A negative step counts down. Try `range(3, 0, -1)`.')
add('Running totals','+=','Start a total at zero. Add one number each time through the loop, then print the total after the loop.',
'total = 0\nfor price in [4, 2, 1]:\n    total += price\nprint(total)','Use += to total 6, 3 and 5. Print only the final result.','Replace the list and leave the final print outside the loop.','total = 0\nfor price in [6, 3, 5]:\n    total += price\nprint(total)',14,'For,AugAssign','The shorter expression `sum([6, 3, 5])` also works when you only need the final sum.')
add('While loops','while','A while loop repeats as long as its condition is true. Make sure the condition eventually changes.',
'n = 2\nwhile n > 0:\n    print(n)\n    n -= 1','Print a countdown from 3 to 1, then print Go!','Start at 3. Put print("Go!") after the loop, without indentation.','n = 3\nwhile n > 0:\n    print(n)\n    n -= 1\nprint("Go!")','3\n2\n1\nGo!','While','If a loop never ends, press Stop. Your editor will keep the code.')
add('Skip & stop','continue · break','Use `continue` to skip the rest of one iteration. Use `break` to leave the loop entirely.',
'for n in [1, 2, 3, 4, 5]:\n    if n == 2:\n        continue\n    print(n)','Skip 2, stop before 4 and print only 1 and 3.','Before print, add a second if condition with break.','for n in [1, 2, 3, 4, 5]:\n    if n == 2:\n        continue\n    if n == 4:\n        break\n    print(n)','1\n3','For,Continue,Break','In nested loops, break exits the innermost loop.')
add('Define a function','def · return','Define a reusable operation with `def`. A parameter receives the input and `return` sends a result back.',
'def double(n):\n    return n * 2\n\nprint(double(4))','Write triple(n) and print triple(4).','Rename both the function definition and its call. Multiply by 3.','def triple(n):\n    return n * 3\n\nprint(triple(4))',12,'FunctionDef,Return,triple','A function definition does not run its body. Step through the call to see the local value of n.')
add('Default arguments','def greet(name="…")','A default is used when the caller omits that argument. Passing an argument overrides it.',
'def greet(name="friend"):\n    return f"Hi, {name}!"\n\nprint(greet())','Use a default of "team". Greet the team, then greet Jo.','Call greet() once and greet("Jo") once.','def greet(name="team"):\n    return f"Hi, {name}!"\n\nprint(greet())\nprint(greet("Jo"))','Hi, team!\nHi, Jo!','default,greet','Default expressions run when a function is defined. Avoid sharing a mutable list as a default.')
add('Local variables','local scope','A name assigned inside a function is usually local to that call. The same name outside can hold a different value.',
'x = 10\ndef show():\n    x = 2\n    print(x)\nshow()\nprint(x)','Change the local x to 5. Print 5 followed by the unchanged outer 10.','Edit the indented assignment only.','x = 10\ndef show():\n    x = 5\n    print(x)\nshow()\nprint(x)','5\n10','FunctionDef,show','The scope label in the player tells you which function owns the current values.')
add('List comprehensions','[expression for …]','A comprehension builds a new list. Read it as an expression applied to each input, with an optional filter.',
'nums = [1, 2, 3, 4]\nresult = [n * n for n in nums]\nprint(result)','Use a comprehension to square only even values.','After for n in nums, add if n % 2 == 0.','nums = [1, 2, 3, 4]\nresult = [n * n for n in nums if n % 2 == 0]\nprint(result)','[4, 16]','ListComp,Mod','The source list remains unchanged. A for loop is often clearer for longer logic.')
add('Sorting with a key','sorted(…, key=…)','Use `sorted()` for a new ordered list. The key function computes what to compare for each item.',
'words = ["lime", "fig", "apple"]\nprint(sorted(words))','Sort the words from shortest to longest.','Pass key=len instead of calling len().','words = ["lime", "fig", "apple"]\nprint(sorted(words, key=len))',"['fig', 'lime', 'apple']",'sorted,key','Use `reverse=True` for descending order. Equal keys retain their original order.')
add('Working with modules','import math','Modules bundle reusable tools. Import math and use dot notation to call a function in it.',
'import math\nprint(math.sqrt(25))','Use math.ceil to round 4.2 upward to the next integer.','Replace math.sqrt(25) with math.ceil(4.2).','import math\nprint(math.ceil(4.2))',5,'Import,ceil','The standard library also contains statistics, random, datetime, json and csv.')
add('Handle an error','try · except','An expected exception can be handled. Catch the specific problem and decide what to do next.',
'try:\n    amount = int("oops")\nexcept ValueError:\n    amount = 0\nprint(amount)','Use a fallback of -1 when conversion fails.','Change the assignment in the except block.','try:\n    amount = int("oops")\nexcept ValueError:\n    amount = -1\nprint(amount)',-1,'Try,ExceptHandler,int','Catching only ValueError keeps other problems visible.')
add('Read a file','with open(…)','A fresh virtual folder includes orders.csv. Use a with block so Python closes the file after reading it.',
'with open("orders.csv") as file:\n    rows = file.readlines()\nprint(rows[0].strip())','Count data rows in orders.csv. Leave out the header.','Use len(rows) and subtract 1. Each sample record occupies one line.','with open("orders.csv") as file:\n    rows = file.readlines()\nprint(len(rows) - 1)',3,'With,open,len','Files live inside this run. Files you create disappear when the run ends. Use csv.DictReader for general CSV parsing.')
add('Classes & objects','class · self','A class describes a kind of object. The __init__ method sets up a new instance. Use self to access its own data.',
'class Ticket:\n    def __init__(self, price):\n        self.price = price\n\nitem = Ticket(8)\nprint(item.price)','Create a Ticket with a price of 15 and print its price.','Change the number passed to Ticket.','class Ticket:\n    def __init__(self, price):\n        self.price = price\n\nitem = Ticket(15)\nprint(item.price)',15,'ClassDef,Ticket,Attribute','Each instance can have a different price. Try creating a second Ticket.')
add('Project: a sales report','csv.DictReader','Turn a file into a tiny report. Each row is a dictionary of text. Convert amounts to integers before adding them.',
'import csv\ntotal = 0\nwith open("orders.csv") as file:\n    for row in csv.DictReader(file):\n        total += int(row["amount"])\nprint(total)','Report paid sales only. The rows are paid 12, pending 7 and paid 15.','Inside the loop test row["status"] == "paid" before adding the amount.','import csv\ntotal = 0\nwith open("orders.csv") as file:\n    for row in csv.DictReader(file):\n        if row["status"] == "paid":\n            total += int(row["amount"])\nprint(total)',27,'If,For,DictReader,int','The starter adds every row. Filtering before adding keeps the pending order out of revenue.')

export const challenges=[];
function challenge(name,fn,args,intro,hint,body,tests){
 const i=challenges.length, head='def '+fn+'('+args+'):\n    ',tail='\n\nprint('+fn+'('+tests[0][0].map(v=>JSON.stringify(v)).join(', ')+'))';
 challenges.push({id:'challenge/'+(i+1),index:i,name,fn,topic:fn+'('+args+')',intro,task:'Complete the function and keep its name. Return the result so all three checks can use it.',hint,starter:head+'pass'+tail,answer:head+body+tail,tests,goal:String(tests[0][1]),tip:'The print call shows one case. The checks call your function separately with other inputs.'})
}
challenge('Minutes to seconds','seconds','minutes','Convert whole minutes into seconds.','Multiply minutes by 60.','return minutes * 60',[[[3],180],[[0],0],[[17],1020]])
challenge('Shipping fee','fee','total','Return 0 for orders of 50 or more and 5 otherwise.','Remember the boundary value of 50.','return 0 if total >= 50 else 5',[[[30],5],[[50],0],[[89],0]])
challenge('Clean a name','clean','name','Remove outer whitespace and convert the name to title case.','Chain strip() and title().','return name.strip().title()',[[[' lina '],'Lina'],[['jo KIM'],'Jo Kim'],[['  '],'']])
challenge('Count positives','positive','values','Count values greater than zero. An empty list should give zero.','Filter out zero and negative numbers.','return sum(1 for n in values if n > 0)',[[[[-1,0,4,5]],2],[[[]],0],[[[1,1,-5]],2]])
challenge('Keep the first copy','unique','values','Remove repeated numbers, keeping the first appearance in order.','Append a number only if it is not already in the result.','result = []\n    for n in values:\n        if n not in result:\n            result.append(n)\n    return result',[[[[3,1,3]],[3,1]],[[[8,8,4,2,4]],[8,4,2]],[[[]],[]]])
challenge('Count words','counts','text','Return a dictionary of word counts. Ignore case and split at whitespace.','Use a loop and dictionary.get(word, 0).','result = {}\n    for word in text.lower().split():\n        result[word] = result.get(word, 0) + 1\n    return result',[[['Red blue RED'],{red:2,blue:1}],[[''],{}],[[' A  a '],{a:2}]])
challenge('Safe average','average','values','Return the mean of the numbers, or zero when the list is empty.','Check the length before dividing.','return sum(values) / len(values) if values else 0',[[[[4,5]],4.5],[[[]],0],[[[-3,0,3]],0]])
challenge('Paid revenue','revenue','orders','Return the sum of amount for rows whose status is paid. Rows are dictionaries.','Loop over orders and check the status on each row.','return sum(row["amount"] for row in orders if row["status"] == "paid")',[[[[{status:'paid',amount:20},{status:'pending',amount:4}]],20],[[[]],0],[[[{status:'paid',amount:8},{status:'paid',amount:3}]],11]])
export const quiz=[
['What does print("2" + "3") display?', ['5','23','2 + 3'],1,'The two strings join together.'],
['Which line assigns an integer?', ['n == 5','n = "5"','n = 5'],2,'A single equals sign assigns the unquoted number.'],
['What does 11 % 4 return?', ['3','2','2.75'],0,'The remainder is 3 after two groups of four.'],
['What type does input() return?', ['int','str','float'],1,'Convert the string before doing arithmetic.'],
['What is [7, 8, 9][1]?', ['7','8','9'],1,'Positions start at zero.'],
['Which expression tests for a missing value?', ['n = None','n == 0','n is None'],2,'Zero can be a valid measurement.'],
['How many passes does range(1, 5) make in a for loop?', ['4','5','6'],0,'The sequence is 1, 2, 3, 4.'],
['Which word skips only the current iteration?', ['break','continue','return'],1,'continue moves to the next iteration.'],
['What does a function return if it reaches its end without a return statement?', ['0','False','None'],2,'Python supplies None by default.'],
['What does len(set([2, 2, 5])) return?', ['2','3','1'],0,'A set keeps distinct elements.'],
['What is {"qty": 4}.get("price", 0)?',['4','None','0'],2,'The key is missing so get uses the fallback.'],
['What does int("tea") raise?', ['IndexError','ValueError','KeyError'],1,'The text cannot be read as an integer.']
];
export const examples=[['A running total',17],['A simple greeting',3],['Input calculator',4],['A countdown',18],['Color list',10],['Function calls',20],['A CSV report',29]];
export const lab={id:'play',name:'Playground',intro:'Write your own Python, experiment with an example or read the included orders.csv file.',starter:lessons[17].starter};

