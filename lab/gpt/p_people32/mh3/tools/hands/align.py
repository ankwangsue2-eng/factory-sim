"""MakeHuman hm08 left wrist and fingers, in a local hand-oriented coordinate frame."""
from inspect_base import np,load
P,F,J=load()
W=J['joint-l-hand']
A=np.array([[J[f'joint-l-finger-{i}-{j}'] for j in range(1,5)] for i in range(1,6)])
unit=lambda a:a/np.linalg.norm(a)
D=unit(A[1:,0].mean(0)-W)
Z0=unit(A[4,0]-A[1,0])
X=unit(np.cross(D,Z0))
Z=unit(np.cross(X,D))
H=np.array([X,D,Z]).T
def local(p):return (p-W)@H
L=local(P)
B=local(A)
