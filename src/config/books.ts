/** Books to stumble on. A fixed, hand-picked list: nothing is looked up online. One line per book, "Title | Author". */
const lists: Record<string, string> = {
  'Literary fiction': `Normal People | Sally Rooney
The God of Small Things | Arundhati Roy
Beloved | Toni Morrison
On Earth We're Briefly Gorgeous | Ocean Vuong
The Remains of the Day | Kazuo Ishiguro
Americanah | Chimamanda Ngozi Adichie
Girl, Woman, Other | Bernardine Evaristo
My Brilliant Friend | Elena Ferrante
Convenience Store Woman | Sayaka Murata
The Vanishing Half | Brit Bennett
Breasts and Eggs | Mieko Kawakami
White Teeth | Zadie Smith
The Secret History | Donna Tartt
My Year of Rest and Relaxation | Ottessa Moshfegh
Interpreter of Maladies | Jhumpa Lahiri
Stay with Me | Ayọ̀bámi Adébáyọ̀
Lessons in Chemistry | Bonnie Garmus
Eleanor Oliphant Is Completely Fine | Gail Honeyman
Before the Coffee Gets Cold | Toshikazu Kawaguchi
The Vegetarian | Han Kang`,
  Classics: `Pride and Prejudice | Jane Austen
Persuasion | Jane Austen
Jane Eyre | Charlotte Brontë
Wuthering Heights | Emily Brontë
Mrs Dalloway | Virginia Woolf
Little Women | Louisa May Alcott
Middlemarch | George Eliot
The Great Gatsby | F. Scott Fitzgerald
Things Fall Apart | Chinua Achebe
Their Eyes Were Watching God | Zora Neale Hurston
Anna Karenina | Leo Tolstoy
The Picture of Dorian Gray | Oscar Wilde
Rebecca | Daphne du Maurier
The Age of Innocence | Edith Wharton
A Room with a View | E. M. Forster
The Bell Jar | Sylvia Plath
Giovanni's Room | James Baldwin
One Hundred Years of Solitude | Gabriel García Márquez
The Count of Monte Cristo | Alexandre Dumas
Frankenstein | Mary Shelley`,
  Romance: `Beach Read | Emily Henry
People We Meet on Vacation | Emily Henry
The Love Hypothesis | Ali Hazelwood
The Kiss Quotient | Helen Hoang
Red, White & Royal Blue | Casey McQuiston
One Last Stop | Casey McQuiston
The Seven Husbands of Evelyn Hugo | Taylor Jenkins Reid
The Flatshare | Beth O'Leary
Get a Life, Chloe Brown | Talia Hibbert
The Hating Game | Sally Thorne
Outlander | Diana Gabaldon
Me Before You | Jojo Moyes
Bringing Down the Duke | Evie Dunmore
The Duke and I | Julia Quinn
Seven Days in June | Tia Williams`,
  'Mystery and thrillers': `Gone Girl | Gillian Flynn
And Then There Were None | Agatha Christie
Murder on the Orient Express | Agatha Christie
The Thursday Murder Club | Richard Osman
The Girl with the Dragon Tattoo | Stieg Larsson
In the Woods | Tana French
The Talented Mr. Ripley | Patricia Highsmith
My Sister, the Serial Killer | Oyinkan Braithwaite
The Silent Patient | Alex Michaelides
Big Little Lies | Liane Moriarty
The Hound of the Baskervilles | Arthur Conan Doyle
Gaudy Night | Dorothy L. Sayers
The Devotion of Suspect X | Keigo Higashino
The Name of the Rose | Umberto Eco
The Maid | Nita Prose`,
  Fantasy: `The Hobbit | J. R. R. Tolkien
A Wizard of Earthsea | Ursula K. Le Guin
The Night Circus | Erin Morgenstern
Piranesi | Susanna Clarke
Jonathan Strange & Mr Norrell | Susanna Clarke
Circe | Madeline Miller
The Priory of the Orange Tree | Samantha Shannon
Uprooted | Naomi Novik
The Fifth Season | N. K. Jemisin
Children of Blood and Bone | Tomi Adeyemi
Six of Crows | Leigh Bardugo
Howl's Moving Castle | Diana Wynne Jones
The House in the Cerulean Sea | TJ Klune
Legends & Lattes | Travis Baldree
Good Omens | Terry Pratchett and Neil Gaiman`,
  'Science fiction': `Dune | Frank Herbert
The Left Hand of Darkness | Ursula K. Le Guin
Kindred | Octavia E. Butler
Parable of the Sower | Octavia E. Butler
Station Eleven | Emily St. John Mandel
Never Let Me Go | Kazuo Ishiguro
Project Hail Mary | Andy Weir
The Martian | Andy Weir
The Handmaid's Tale | Margaret Atwood
The Long Way to a Small, Angry Planet | Becky Chambers
A Psalm for the Wild-Built | Becky Chambers
The Hitchhiker's Guide to the Galaxy | Douglas Adams
The Three-Body Problem | Liu Cixin
Fahrenheit 451 | Ray Bradbury
Stories of Your Life and Others | Ted Chiang`,
  'Historical fiction': `Pachinko | Min Jin Lee
Homegoing | Yaa Gyasi
Half of a Yellow Sun | Chimamanda Ngozi Adichie
Wolf Hall | Hilary Mantel
The Book Thief | Markus Zusak
All the Light We Cannot See | Anthony Doerr
Hamnet | Maggie O'Farrell
The Nightingale | Kristin Hannah
A Gentleman in Moscow | Amor Towles
Fingersmith | Sarah Waters
The Song of Achilles | Madeline Miller
Girl with a Pearl Earring | Tracy Chevalier
The Underground Railroad | Colson Whitehead
A Thousand Splendid Suns | Khaled Hosseini
Memoirs of a Geisha | Arthur Golden`,
  'Memoir and biography': `Becoming | Michelle Obama
I Know Why the Caged Bird Sings | Maya Angelou
Just Kids | Patti Smith
Crying in H Mart | Michelle Zauner
Educated | Tara Westover
Know My Name | Chanel Miller
Wild | Cheryl Strayed
Born a Crime | Trevor Noah
The Year of Magical Thinking | Joan Didion
Persepolis | Marjane Satrapi
Everything I Know About Love | Dolly Alderton
When Breath Becomes Air | Paul Kalanithi
In the Dream House | Carmen Maria Machado
Eat, Pray, Love | Elizabeth Gilbert
Lab Girl | Hope Jahren
A Moveable Feast | Ernest Hemingway`,
  'Essays and ideas': `A Room of One's Own | Virginia Woolf
Bad Feminist | Roxane Gay
All About Love | bell hooks
Trick Mirror | Jia Tolentino
Slouching Towards Bethlehem | Joan Didion
We Should All Be Feminists | Chimamanda Ngozi Adichie
Braiding Sweetgrass | Robin Wall Kimmerer
Invisible Women | Caroline Criado Perez
Sapiens | Yuval Noah Harari
Quiet | Susan Cain
Ways of Seeing | John Berger
Men Explain Things to Me | Rebecca Solnit
The Body Keeps the Score | Bessel van der Kolk
Minor Feelings | Cathy Park Hong
The Artist's Way | Julia Cameron`,
  'Living and working well': `Four Thousand Weeks | Oliver Burkeman
Atomic Habits | James Clear
Big Magic | Elizabeth Gilbert
Deep Work | Cal Newport
The Gifts of Imperfection | Brené Brown
Set Boundaries, Find Peace | Nedra Glover Tawwab
I Will Teach You to Be Rich | Ramit Sethi
Essentialism | Greg McKeown
Bird by Bird | Anne Lamott
Daring Greatly | Brené Brown
Wintering | Katherine May
How to Do Nothing | Jenny Odell
Year of Yes | Shonda Rhimes
The Life-Changing Magic of Tidying Up | Marie Kondo
Steal Like an Artist | Austin Kleon`,
  Poetry: `Devotions | Mary Oliver
Milk and Honey | Rupi Kaur
The Prophet | Kahlil Gibran
Ariel | Sylvia Plath
Citizen: An American Lyric | Claudia Rankine
Night Sky with Exit Wounds | Ocean Vuong
And Still I Rise | Maya Angelou
Twenty Love Poems and a Song of Despair | Pablo Neruda
The Carrying | Ada Limón
Call Us What We Carry | Amanda Gorman`,
}
export interface Find { title: string; author: string; genre: string }
export const genres = Object.keys(lists)
export const books: Find[] = genres.flatMap((genre) => lists[genre].split('\n').map((l) => { const [title, author] = l.split(' | '); return { title, author, genre } }))
